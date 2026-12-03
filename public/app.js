const authPanel = document.querySelector("#auth-panel");
const authButton = document.querySelector("#auth-button");
const studentLoginButton = document.querySelector("#student-login");
const adminLoginButton = document.querySelector("#admin-login");
const googleLoginButton = document.querySelector("#google-login");
const authDescription = document.querySelector("#auth-description");
const campusRequestPanel = document.querySelector("#campus-request-panel");
const campusRequestForm = document.querySelector("#campus-request-form");
const emailDomainInput = document.querySelector("#email-domain");
const campusSetupPanel = document.querySelector("#campus-setup-panel");
const campusSetupForm = document.querySelector("#campus-setup-form");
const userBadge = document.querySelector("#user-badge");
const userAvatar = document.querySelector("#user-avatar");
const userName = document.querySelector("#user-name");
const composer = document.querySelector("#composer");
const reportsPanel = document.querySelector("#reports-panel");
const reportForm = document.querySelector("#report-form");
const messagesElement = document.querySelector("#messages");
const notice = document.querySelector("#notice");
const locationCheckbox = document.querySelector("#include-location");
const locationStatus = document.querySelector("#location-status");

let supabase = null;
let session = null;
let authMode = "student";
let locationValue = null;
let campusSetupToken = "";

function showNotice(message) {
  notice.textContent = message;
  notice.classList.add("visible");
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => notice.classList.remove("visible"), 4500);
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
  const response = await fetch(path, { ...options, headers });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data.error) message = data.error;
    } catch {}
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

function setAuthMode(mode) {
  authMode = mode;
  const adminMode = mode === "admin";
  authDescription.textContent = adminMode
    ? "Campus administrators sign in with Google. If your campus is not set up, request a one-use setup link."
    : "Students can sign in or create an account with their university Google account.";
  googleLoginButton.textContent = adminMode
    ? "Continue with Google as campus admin"
    : "Continue with Google";
}

function showSignedOut() {
  authPanel.hidden = false;
  campusRequestPanel.hidden = true;
  campusSetupPanel.hidden = true;
  composer.hidden = true;
  reportsPanel.hidden = true;
  userBadge.hidden = true;
}

function renderUser(profile) {
  userName.textContent = profile.display_name || "Campus member";
  userAvatar.textContent = "";
  const imageUrl = safeGoogleImageUrl(profile.avatar_url);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = "";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => {
      userAvatar.textContent = initials(profile.display_name);
    }, { once: true });
    userAvatar.append(image);
  } else {
    userAvatar.textContent = initials(profile.display_name);
  }
  userBadge.hidden = false;
}

function safeGoogleImageUrl(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      (url.hostname === "googleusercontent.com" || url.hostname.endsWith(".googleusercontent.com"))
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function initials(name) {
  const value = typeof name === "string" ? name.trim() : "";
  return value ? value.slice(0, 1).toUpperCase() : "?";
}

async function resolveMembership() {
  return api("/api/auth/resolve-membership", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  });
}

async function handleSignedIn() {
  if (!session) {
    showSignedOut();
    return;
  }

  if (campusSetupToken) {
    authPanel.hidden = true;
    campusRequestPanel.hidden = true;
    campusSetupPanel.hidden = false;
    composer.hidden = true;
    userBadge.hidden = true;
    return;
  }

  try {
    const profile = await resolveMembership();
    if (profile.approved) {
      if (authMode === "admin" && profile.role !== "campus_admin" && profile.role !== "admin") {
        authPanel.hidden = true;
        campusSetupPanel.hidden = true;
        campusRequestPanel.hidden = true;
        composer.hidden = true;
        renderUser(profile);
        showNotice("This campus is already configured, but this account is not a campus administrator.");
        return;
      }
      authPanel.hidden = true;
      campusRequestPanel.hidden = true;
      campusSetupPanel.hidden = true;
      composer.hidden = false;
      reportsPanel.hidden = false;
      renderUser(profile);
      if (profile.role === "campus_admin" || profile.role === "admin") {
        showNotice(`Signed in as campus administrator${profile.campus_name ? ` for ${profile.campus_name}` : ""}`);
      }
      await loadReports();
      return;
    }

    renderUser(profile);
    composer.hidden = true;
    reportsPanel.hidden = true;
    authPanel.hidden = authMode === "admin";
    campusRequestPanel.hidden = authMode !== "admin";
    campusSetupPanel.hidden = true;
    const emailDomain = session.user.email?.split("@").pop()?.toLowerCase() || "";
    emailDomainInput.value = emailDomain;
    if (authMode === "student") {
      showNotice("No campus is configured for this email domain yet. Ask your campus administrator to set it up.");
    }
  } catch (error) {
    showSignedOut();
    showNotice(error.message);
  }
}

async function initialize() {
  const setupMatch = window.location.hash.match(/(?:^#|&)campus-setup=([a-f0-9]{64})/i);
  if (setupMatch) {
    campusSetupToken = setupMatch[1];
    sessionStorage.setItem("campusSetupToken", campusSetupToken);
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    setAuthMode("admin");
  } else {
    campusSetupToken = sessionStorage.getItem("campusSetupToken") || "";
    authMode = sessionStorage.getItem("authIntent") === "admin" ? "admin" : "student";
    setAuthMode(authMode);
  }

  try {
    const config = await api("/api/config");
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      showSignedOut();
      showNotice("Supabase is not configured");
      return;
    }
    const module = await import("https://esm.sh/@supabase/supabase-js@2");
    supabase = module.createClient(config.supabaseUrl, config.supabaseAnonKey);
    const current = await supabase.auth.getSession();
    session = current.data.session;
    if (session) {
      await handleSignedIn();
    } else {
      showSignedOut();
    }
  } catch (error) {
    showSignedOut();
    showNotice(error.message);
  }
}

studentLoginButton.addEventListener("click", () => {
  setAuthMode("student");
  if (session) handleSignedIn();
});

adminLoginButton.addEventListener("click", () => {
  setAuthMode("admin");
  if (session) handleSignedIn();
});

googleLoginButton.addEventListener("click", async () => {
  if (!supabase) return showNotice("Supabase is not configured");
  sessionStorage.setItem("authIntent", authMode);
  if (campusSetupToken) sessionStorage.setItem("campusSetupToken", campusSetupToken);
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        scopes: "openid email profile",
        queryParams: { prompt: "select_account" }
      }
    });
    if (error) throw error;
  } catch (error) {
    showNotice(error.message);
  }
});

authButton.addEventListener("click", async () => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) return showNotice(error.message);
  session = null;
  campusSetupToken = "";
  sessionStorage.removeItem("campusSetupToken");
  sessionStorage.removeItem("authIntent");
  setAuthMode("student");
  showSignedOut();
  messagesElement.textContent = "";
});

campusRequestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const result = await api("/api/campus-setup/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email_domain: emailDomainInput.value })
    });
    campusRequestPanel.hidden = true;
    showNotice(result.message);
  } catch (error) {
    showNotice(error.message);
  }
});

campusSetupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(campusSetupForm);
  const buildingsText = String(form.get("buildings") || "");
  const payload = {
    token: campusSetupToken,
    workplace_name: String(form.get("workplace_name")),
    campus_name: String(form.get("campus_name")),
    latitude: Number(form.get("latitude")),
    longitude: Number(form.get("longitude")),
    buildings: buildingsText.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)
  };
  try {
    await api("/api/campus-setup/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    campusSetupToken = "";
    sessionStorage.removeItem("campusSetupToken");
    setAuthMode("admin");
    const profile = await resolveMembership();
    authPanel.hidden = true;
    campusRequestPanel.hidden = true;
    campusSetupPanel.hidden = true;
    composer.hidden = false;
    reportsPanel.hidden = false;
    renderUser(profile);
    showNotice("Campus created. Your campus administrator account is ready.");
    await loadReports();
  } catch (error) {
    showNotice(error.message);
  }
});

locationCheckbox.addEventListener("change", () => {
  locationValue = null;
  locationStatus.textContent = "";
  if (!locationCheckbox.checked) return;
  if (!navigator.geolocation) {
    locationStatus.textContent = "Location is not supported by this browser.";
    locationCheckbox.checked = false;
    return;
  }
  locationStatus.textContent = "Requesting location...";
  navigator.geolocation.getCurrentPosition(
    (position) => {
      locationValue = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };
      locationStatus.textContent = "Location attached.";
    },
    (error) => {
      locationCheckbox.checked = false;
      locationStatus.textContent = `Location unavailable: ${error.message}`;
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
});

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(reportForm);
  const payload = {
    report_type: String(form.get("report_type")),
    title: String(form.get("title")),
    body: String(form.get("body"))
  };
  if (locationValue) {
    payload.latitude = locationValue.latitude;
    payload.longitude = locationValue.longitude;
  }
  try {
    await api("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    reportForm.reset();
    locationCheckbox.checked = false;
    locationValue = null;
    locationStatus.textContent = "";
    showNotice("Lost & Found report published");
    await loadReports();
  } catch (error) {
    showNotice(error.message);
  }
});

async function loadReports() {
  try {
    const reports = await api("/api/reports");
    renderReports(reports);
  } catch (error) {
    messagesElement.textContent = "";
    showNotice(error.message);
  }
}

function renderReports(reports) {
  messagesElement.textContent = "";
  if (!reports.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No Lost & Found reports yet.";
    messagesElement.append(empty);
    return;
  }

  for (const report of reports) {
    const card = document.createElement("article");
    card.className = "message-card";
    const title = document.createElement("h3");
    title.textContent = `${report.report_type === "found" ? "Found" : "Lost"}: ${report.title}`;
    const body = document.createElement("p");
    body.textContent = report.body;
    const meta = document.createElement("div");
    meta.className = "message-meta";
    const details = document.createElement("span");
    details.textContent = new Date(report.created_at).toLocaleString();
    meta.append(details);

    if (session?.user?.id === report.user_id) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "button danger";
      remove.textContent = "Delete report";
      remove.addEventListener("click", async () => {
        if (!confirm("Delete this Lost & Found report?")) return;
        try {
          await api(`/api/reports/${encodeURIComponent(report.id)}`, { method: "DELETE" });
          showNotice("Report deleted");
          await loadReports();
        } catch (error) {
          showNotice(error.message);
        }
      });
      meta.append(remove);
    }

    card.append(title, body, meta);
    if (report.latitude != null && report.longitude != null) {
      const location = document.createElement("p");
      location.className = "muted";
      location.textContent = `Location: ${Number(report.latitude).toFixed(5)}, ${Number(report.longitude).toFixed(5)}`;
      card.append(location);
    }
    messagesElement.append(card);
  }
}

document.querySelector("#refresh-button").addEventListener("click", loadReports);
initialize();
