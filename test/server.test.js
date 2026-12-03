const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { app, getEmailDomain, emailMatchesDomain, isVerifiedGoogleUser } = require("../server");

async function request(path, options = {}) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    return await new Promise((resolve, reject) => {
      const req = http.request({
        host: "127.0.0.1",
        port: address.port,
        path,
        method: options.method || "GET",
        headers: options.headers || {}
      }, (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => resolve({
          status: res.statusCode,
          body: body ? JSON.parse(body) : null
        }));
      });
      req.on("error", reject);
      if (options.body) req.end(options.body);
      else req.end();
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("health endpoint responds", async () => {
  const response = await request("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { ok: true });
});

test("protected report creation requires a bearer token", async () => {
  const response = await request("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Test", body: "Test message" })
  });
  assert.equal(response.status, 401);
  assert.equal(response.body.error, "Sign in required");
});

test("signed-out report list requires sign-in", async () => {
  const response = await request("/api/reports");
  assert.equal(response.status, 401);
  assert.equal(response.body.error, "Sign in required");
});

test("email membership requires an exact normalized domain", () => {
  assert.equal(getEmailDomain("Student@Campus.Example"), "campus.example");
  assert.equal(emailMatchesDomain("Student@Campus.Example", "CAMPUS.EXAMPLE"), true);
  assert.equal(emailMatchesDomain("student@notcampus.example", "campus.example"), false);
  assert.equal(emailMatchesDomain("student@campus.example.evil", "campus.example"), false);
});

test("membership requires a verified Google identity", () => {
  assert.equal(isVerifiedGoogleUser({
    email: "student@campus.example",
    email_confirmed_at: "2026-01-01T00:00:00Z",
    app_metadata: { provider: "google" }
  }), true);
  assert.equal(isVerifiedGoogleUser({
    email: "student@campus.example",
    app_metadata: { provider: "email" }
  }), false);
  assert.equal(isVerifiedGoogleUser({
    email: "student@campus.example",
    app_metadata: { provider: "google" }
  }), false);
});

test("signed-out campus setup endpoints require authentication", async () => {
  const requestResult = await request("/api/campus-setup/request", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email_domain: "campus.example" })
  });
  const redeemResult = await request("/api/campus-setup/redeem", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: "f".repeat(64) })
  });

  assert.equal(requestResult.status, 401);
  assert.equal(redeemResult.status, 401);
});

test("the signed-out page hides reports and offers separate student/admin sign-in", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "public", "index.html"), "utf8");
  const styles = fs.readFileSync(path.join(__dirname, "..", "public", "styles.css"), "utf8");
  assert.match(html, /id="student-login"/);
  assert.match(html, /id="admin-login"/);
  assert.match(html, /id="reports-panel" hidden/);
  assert.match(styles, /\[hidden\]\s*\{\s*display:\s*none\s*!important;/);
});
