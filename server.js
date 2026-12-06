require("dotenv").config();

if (require.main === module) {
  console.log(`Starting Lost & Found with Node ${process.version}`);
}

const path = require("path");
const crypto = require("node:crypto");
const express = require("express");
const helmet = require("helmet");
const { createClient } = require("@supabase/supabase-js");
const { domainToASCII } = require("node:url");

const app = express();
const port = Number(process.env.PORT || 3000);
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const approvalEmail = process.env.CAMPUS_APPROVAL_EMAIL;
const resendApiKey = process.env.RESEND_API_KEY;
const resendFromEmail = process.env.RESEND_FROM_EMAIL;
const appBaseUrl = process.env.APP_BASE_URL;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "64kb" }));
app.use(express.static(path.join(__dirname, "public")));

function configuredSupabase() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  try {
    const hostname = new URL(supabaseUrl).hostname;
    if (!hostname.endsWith(".supabase.co")) return null;
  } catch {
    return null;
  }
  return { supabaseUrl, supabaseAnonKey };
}

function userClient(token) {
  const config = configuredSupabase();
  if (!config) return null;
  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  });
}

function serviceClient() {
  const config = configuredSupabase();
  if (!config || !supabaseServiceRoleKey) {
    const error = new Error("Campus onboarding is not configured");
    error.status = 503;
    throw error;
  }
  return createClient(config.supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function requestBody(req) {
  return req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
}

function getEmailDomain(email) {
  if (typeof email !== "string") return "";
  const separator = email.lastIndexOf("@");
  if (separator <= 0 || separator === email.length - 1) return "";
  return domainToASCII(email.slice(separator + 1).toLowerCase());
}

function emailMatchesDomain(email, domain) {
  const normalizedDomain = typeof domain === "string"
    ? domainToASCII(domain.trim().toLowerCase())
    : "";
  return Boolean(normalizedDomain && getEmailDomain(email) === normalizedDomain);
}

function isVerifiedGoogleUser(user) {
  if (!user) return false;
  const isGoogle = user.app_metadata?.provider === "google" ||
    user.identities?.some((identity) => identity.provider === "google");
  return Boolean(isGoogle && user.email_confirmed_at && getEmailDomain(user.email));
}

const requireAuthenticatedUser = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return res.status(401).json({ error: "Sign in required" });

  const config = configuredSupabase();
  if (!config) return res.status(503).json({ error: "Supabase is not configured" });

  const verifier = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data, error } = await verifier.auth.getUser(token);
  if (error || !data?.user) return res.status(401).json({ error: "Invalid or expired session" });

  req.user = data.user;
  req.token = token;
  req.db = userClient(token);
  next();
});

function requireGoogleUser(req, res, next) {
  if (!isVerifiedGoogleUser(req.user)) {
    return res.status(403).json({ error: "Use a Google account with a verified email address" });
  }
  next();
}

const requireApprovedUser = asyncHandler(async (req, res, next) => {
  if (!req.user || !req.db) return res.status(401).json({ error: "Sign in required" });
  const { data: profile, error: profileError } = await req.db
    .from("profiles")
    .select("user_id, display_name, avatar_url, approved, role, campus_id")
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (profileError) return res.status(500).json({ error: "Could not verify membership" });
  if (!profile?.approved) return res.status(403).json({ error: "Membership approval required" });

  req.profile = profile;
  next();
});

const requireVerifiedGoogleUser = [requireAuthenticatedUser, requireGoogleUser];

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/api/config", (_req, res) => {
  res.json({
    supabaseUrl: supabaseUrl || "",
    supabaseAnonKey: supabaseAnonKey || "",
    aiConfigured: Boolean(process.env.OPENAI_API_KEY)
  });
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

app.post("/api/auth/resolve-membership", requireVerifiedGoogleUser, asyncHandler(async (req, res) => {
  const domain = getEmailDomain(req.user.email);
  const admin = serviceClient();
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("user_id, display_name, avatar_url, approved, role, campus_id")
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (profileError) return res.status(500).json({ error: "Could not read profile" });
  if (!profile) return res.status(403).json({ error: "Profile is not available" });

  const { data: campus, error: campusError } = await admin
    .from("campuses")
    .select("id, name, workplace_name, email_domain")
    .eq("email_domain", domain)
    .maybeSingle();

  if (campusError) return res.status(500).json({ error: "Could not resolve campus membership" });
  if (!campus) {
    return res.json({
      approved: false,
      role: profile.role,
      display_name: profile.display_name,
      avatar_url: profile.avatar_url
    });
  }
  if (profile.campus_id && profile.campus_id !== campus.id && profile.approved) {
    return res.status(403).json({ error: "This account belongs to a different campus" });
  }

  const updates = {
    campus_id: campus.id,
    approved: true
  };
  if (!["campus_admin", "admin"].includes(profile.role)) updates.role = "member";
  const { data: updated, error: updateError } = await admin
    .from("profiles")
    .update(updates)
    .eq("user_id", req.user.id)
    .select("user_id, display_name, avatar_url, approved, role, campus_id")
    .single();

  if (updateError) return res.status(500).json({ error: "Could not approve campus membership" });
  res.json({
    ...updated,
    campus_name: campus.name,
    workplace_name: campus.workplace_name
  });
}));

app.post("/api/campus-setup/request", requireVerifiedGoogleUser, asyncHandler(async (req, res) => {
  const email = req.user.email.toLowerCase();
  const domain = getEmailDomain(email);
  const body = requestBody(req);
  const requestedDomain = typeof body.email_domain === "string"
    ? domainToASCII(body.email_domain.trim().toLowerCase())
    : "";
  if (!requestedDomain || !emailMatchesDomain(email, requestedDomain)) {
    return res.status(400).json({ error: "Use the exact domain of your verified Google email" });
  }
  if (!approvalEmail || !resendApiKey || !resendFromEmail || !appBaseUrl) {
    return res.status(503).json({ error: "Campus setup email is not configured" });
  }

  const admin = serviceClient();
  const { data: existingCampus, error: campusCheckError } = await admin
    .from("campuses")
    .select("id")
    .eq("email_domain", requestedDomain)
    .maybeSingle();
  if (campusCheckError) return res.status(500).json({ error: "Could not check campus registration" });
  if (existingCampus) {
    return res.status(409).json({ error: "This campus domain is already registered. Use student sign-in." });
  }

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: rateError } = await admin
    .from("campus_setup_requests")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if (rateError) return res.status(500).json({ error: "Could not check setup request limits" });
  if (count >= 5) return res.status(429).json({ error: "Campus setup requests are temporarily limited" });

  const { data: previous, error: previousError } = await admin
    .from("campus_setup_requests")
    .select("id, redeemed_at, expires_at")
    .eq("requested_by", req.user.id)
    .maybeSingle();
  if (previousError) return res.status(500).json({ error: "Could not check your previous request" });
  if (previous?.redeemed_at) return res.status(409).json({ error: "This account has already created a campus" });
  if (previous && new Date(previous.expires_at).getTime() > Date.now()) {
    return res.status(409).json({ error: "A setup link for this account is already pending" });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const requestRecord = {
    requested_by: req.user.id,
    requested_email: email,
    email_domain: requestedDomain,
    token_hash: tokenHash,
    expires_at: expiresAt,
    redeemed_at: null
  };
  const saved = previous
    ? await admin.from("campus_setup_requests").update(requestRecord).eq("id", previous.id)
    : await admin.from("campus_setup_requests").insert(requestRecord);
  if (saved.error) return res.status(500).json({ error: "Could not create campus setup request" });

  const setupLink = `${appBaseUrl.replace(/\/+$/, "")}/#campus-setup=${token}`;
  const emailPayload = {
    from: resendFromEmail,
    to: [approvalEmail],
    subject: `Campus setup request for ${requestedDomain}`,
    text: `A verified campus administrator requested setup for ${requestedDomain} using ${email}. Forward this one-use link to that administrator: ${setupLink}\n\nThe link expires in 48 hours and is bound to the requesting Google account.`,
    html: `<p>A verified campus administrator requested setup for <strong>${escapeHtml(requestedDomain)}</strong> using ${escapeHtml(email)}.</p><p>Forward this one-use link to that administrator: <a href="${escapeHtml(setupLink)}">Complete campus setup</a></p><p>The link expires in 48 hours and is bound to the requesting Google account.</p>`
  };
  let emailResponse;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(emailPayload),
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    const invalidated = await admin
      .from("campus_setup_requests")
      .update({ expires_at: new Date().toISOString() })
      .eq("token_hash", tokenHash);
    if (invalidated.error) console.error("Could not invalidate unsent campus setup token");
    console.error("Campus setup email transport failed");
    return res.status(502).json({ error: "Could not send campus setup email; check email provider configuration" });
  }
  if (!emailResponse.ok) {
    const invalidated = await admin
      .from("campus_setup_requests")
      .update({ expires_at: new Date().toISOString() })
      .eq("token_hash", tokenHash);
    if (invalidated.error) console.error("Could not invalidate unsent campus setup token");
    console.error(`Resend rejected campus setup email with HTTP ${emailResponse.status}`);
    return res.status(502).json({ error: "Could not send campus setup email; check email provider configuration" });
  }

  res.status(202).json({ message: "Campus setup request sent to the configured owner email" });
}));

app.post("/api/campus-setup/redeem", requireVerifiedGoogleUser, asyncHandler(async (req, res) => {
  const body = requestBody(req);
  const token = typeof body.token === "string" ? body.token : "";
  const workplaceName = typeof body.workplace_name === "string" ? body.workplace_name.trim() : "";
  const campusName = typeof body.campus_name === "string" ? body.campus_name.trim() : "";
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const buildings = Array.isArray(body.buildings)
    ? body.buildings.map((item) => typeof item === "string" ? item.trim() : "").filter(Boolean)
    : [];

  if (!/^[a-f0-9]{64}$/i.test(token)) return res.status(400).json({ error: "Invalid setup link" });
  if (!workplaceName || workplaceName.length > 120 || !campusName || campusName.length > 120) {
    return res.status(400).json({ error: "Workplace and campus names are required (120 characters maximum)" });
  }
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: "Enter valid campus coordinates" });
  }
  if (buildings.length > 25 || buildings.some((building) => building.length > 100)) {
    return res.status(400).json({ error: "Enter up to 25 building names, each 100 characters or fewer" });
  }

  const admin = serviceClient();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const { data: campusId, error } = await admin.rpc("redeem_campus_setup", {
    p_token_hash: tokenHash,
    p_user_id: req.user.id,
    p_email: req.user.email.toLowerCase(),
    p_workplace_name: workplaceName,
    p_campus_name: campusName,
    p_latitude: latitude,
    p_longitude: longitude,
    p_buildings: buildings
  });
  if (error) {
    const expectedFailure = [
      "Setup link is invalid",
      "Setup link has already been used",
      "Setup link has expired",
      "Setup link does not match the signed-in university account",
      "A campus is already registered for this email domain"
    ].some((message) => error.message.includes(message));
    if (!expectedFailure) {
      console.error("Campus setup redemption RPC failed");
      return res.status(500).json({ error: "Could not complete campus setup" });
    }
    return res.status(400).json({ error: "Setup link is invalid, expired, already used, or belongs to another account" });
  }
  res.status(201).json({ campus_id: campusId, role: "campus_admin", approved: true });
}));

app.get("/api/reports", requireVerifiedGoogleUser, requireApprovedUser, asyncHandler(async (req, res) => {
  const { data, error } = await req.db
    .from("reports")
    .select("id, user_id, report_type, title, body, latitude, longitude, created_at")
    .eq("campus_id", req.profile.campus_id)
    .eq("hidden", false)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: "Could not load reports" });
  res.json(data || []);
}));

app.post("/api/reports", requireVerifiedGoogleUser, requireApprovedUser, asyncHandler(async (req, res) => {
  const body = requestBody(req);
  const reportType = typeof body.report_type === "string" ? body.report_type : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const reportBody = typeof body.body === "string" ? body.body.trim() : "";
  const latitude = body.latitude;
  const longitude = body.longitude;

  if (!["lost", "found"].includes(reportType)) {
    return res.status(400).json({ error: "Report type must be lost or found" });
  }
  if (!title || title.length > 120) {
    return res.status(400).json({ error: "Title is required and must be 120 characters or fewer" });
  }
  if (!reportBody || reportBody.length > 3000) {
    return res.status(400).json({ error: "Message is required and must be 3000 characters or fewer" });
  }

  let location = null;
  if (latitude !== undefined && longitude !== undefined) {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
        !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({ error: "Invalid location" });
    }
    location = { latitude: lat, longitude: lng };
  }

  const { data, error } = await req.db
    .from("reports")
    .insert({
      user_id: req.user.id,
      campus_id: req.profile.campus_id,
      report_type: reportType,
      title,
      body: reportBody,
      latitude: location?.latitude ?? null,
      longitude: location?.longitude ?? null
    })
    .select("id, user_id, report_type, title, body, latitude, longitude, created_at")
    .single();

  if (error) return res.status(500).json({ error: "Could not create report" });
  res.status(201).json(data);
}));

app.delete("/api/reports/:id", requireVerifiedGoogleUser, requireApprovedUser, asyncHandler(async (req, res) => {
  const { error } = await req.db
    .from("reports")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id);
  if (error) return res.status(500).json({ error: "Could not delete report" });
  res.status(204).end();
}));

app.use((error, _req, res, _next) => {
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error("Request failed with an unexpected server error");
  res.status(status).json({
    error: status === 500 ? "An unexpected server error occurred" : error.message
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

if (require.main === module) {
  console.log(`Binding HTTP server to 0.0.0.0:${port}`);
  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`Lost & Found listening on port ${port}`);
  });
  server.on("error", (error) => {
    console.error(`Failed to bind HTTP server on port ${port}: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  app,
  getEmailDomain,
  emailMatchesDomain,
  isVerifiedGoogleUser,
  requireApprovedUser,
  requireAuthenticatedUser,
  requireGoogleUser
};
