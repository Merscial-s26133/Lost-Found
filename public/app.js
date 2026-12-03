const authPanel = document.querySelector("#auth-panel");
const authButton = document.querySelector("#auth-button");
const authForm = document.querySelector("#auth-form");
const reportForm = document.querySelector("#report-form");
const composer = document.querySelector("#composer");
const messagesElement = document.querySelector("#messages");
const notice = document.querySelector("#notice");
const locationCheckbox = document.querySelector("#include-location");
const locationStatus = document.querySelector("#location-status");

let supabase = null;
let session = null;
let locationValue = null;

function showNotice(message) {
  notice.textContent = message;
  notice.classList.add("visible");
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => notice.classList.remove("visible"), 3500);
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

async function initialize() {
  try {
    const config = await api("/api/config");
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      showNotice("Supabase is not configured");
      if (session) await loadReports();
      return;
    }
    const module = await import("https://esm.sh/@supabase/supabase-js@2");
    supabase = module.createClient(config.supabaseUrl, config.supabaseAnonKey);
    const current = await supabase.auth.getSession();
    session = current.data.session;
    if (session) {
      await syncSession();
    }
  } catch (error) {
    showNotice(error.message);
  }
  await loadReports();
}

async function syncSession() {
  if (!session) {
    authButton.textContent = "Sign in";
    composer.hidden = true;
    authPanel.hidden = true;
    return;
  }
  authButton.textContent = "Sign out";
  authPanel.hidden = true;
  composer.hidden = false;
}

authButton.addEventListener("click", () => {
  if (session) {
    supabase.auth.signOut().finally(() => {
      session = null;
      syncSession();
      showNotice("Signed out");
    });
  } else {
    authPanel.hidden = !authPanel.hidden;
  }
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(authForm);
  try {
    const result = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password"))
    });
    if (result.error) throw result.error;
    session = result.data.session;
    await syncSession();
    await loadReports();
    showNotice("Signed in");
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
    showNotice("Message published");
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
    empty.textContent = "No shared messages yet.";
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
      remove.textContent = "Delete";
      remove.addEventListener("click", async () => {
        if (!confirm("Delete this message?")) return;
        try {
          await api(`/api/reports/${encodeURIComponent(report.id)}`, { method: "DELETE" });
          showNotice("Message deleted");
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
