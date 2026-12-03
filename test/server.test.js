const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { app } = require("../server");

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
