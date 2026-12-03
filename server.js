require("dotenv").config();

const path = require("path");
const express = require("express");
const helmet = require("helmet");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = Number(process.env.PORT || 3000);
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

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

async function requireApprovedUser(req, res, next) {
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

  const db = userClient(token);
  const { data: profile, error: profileError } = await db
    .from("profiles")
    .select("user_id, display_name, approved")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError) return res.status(500).json({ error: "Could not verify membership" });
  if (!profile?.approved) return res.status(403).json({ error: "Membership approval required" });

  req.user = data.user;
  req.token = token;
  req.db = db;
  req.profile = profile;
  next();
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/api/config", (_req, res) => {
  res.json({
    supabaseUrl: supabaseUrl || "",
    supabaseAnonKey: supabaseAnonKey || "",
    aiConfigured: Boolean(process.env.OPENAI_API_KEY)
  });
});

app.get("/api/reports", requireApprovedUser, async (req, res) => {
  const { data, error } = await req.db
    .from("reports")
    .select("id, user_id, report_type, title, body, latitude, longitude, created_at")
    .eq("hidden", false)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: "Could not load reports" });
  res.json(data || []);
});

app.post("/api/invitations/redeem", requireApprovedUser, async (req, res) => {
  res.status(410).json({ error: "Redeem invitation through the signup flow" });
});

app.post("/api/reports", requireApprovedUser, async (req, res) => {
  const reportType = typeof req.body.report_type === "string" ? req.body.report_type : "";
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const body = typeof req.body.body === "string" ? req.body.body.trim() : "";
  const latitude = req.body.latitude;
  const longitude = req.body.longitude;

  if (!["lost", "found"].includes(reportType)) {
    return res.status(400).json({ error: "Report type must be lost or found" });
  }
  if (!title || title.length > 120) {
    return res.status(400).json({ error: "Title is required and must be 120 characters or fewer" });
  }
  if (!body || body.length > 3000) {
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
      report_type: reportType,
      title,
      body,
      latitude: location?.latitude ?? null,
      longitude: location?.longitude ?? null
    })
    .select("id, user_id, report_type, title, body, latitude, longitude, created_at")
    .single();

  if (error) return res.status(500).json({ error: "Could not create report" });
  res.status(201).json(data);
});

app.delete("/api/reports/:id", requireApprovedUser, async (req, res) => {
  const { error } = await req.db
    .from("reports")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id);
  if (error) return res.status(500).json({ error: "Could not delete report" });
  res.status(204).end();
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

if (require.main === module) {
  app.listen(port, "0.0.0.0", () => {
    console.log(`Lost & Found listening on port ${port}`);
  });
}

module.exports = { app, requireApprovedUser };
