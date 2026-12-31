import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

function env(extra = {}) {
  return {
    OWNER_ORIGIN: "https://samani12.github.io",
    FIREBASE_WEB_API_KEY: "test-key",
    META_APP_SECRET: "test-app-secret",
    WHATSAPP_VERIFY_TOKEN: "test-verify",
    DB: {
      prepare() { return { bind() { return this; }, async run() { return {}; }, async all() { return { results: [] }; }, async first() { return null; } }; },
    },
    ...extra,
  };
}
test("health endpoint returns service status without secrets", async () => {
  const res = await worker.fetch(new Request("https://bridge.example/health"), env());
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(JSON.stringify(body).includes("test-app-secret"), false);
});
test("webhook verification rejects a wrong token", async () => {
  const req = new Request("https://bridge.example/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=abc");
  const res = await worker.fetch(req, env());
  assert.equal(res.status, 403);
});
test("webhook verification echoes the challenge for the correct token", async () => {
  const req = new Request("https://bridge.example/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=test-verify&hub.challenge=abc123");
  const res = await worker.fetch(req, env());
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "abc123");
});
test("webhook rejects unsigned payloads", async () => {
  const req = new Request("https://bridge.example/webhooks/whatsapp", { method: "POST", body: JSON.stringify({ object: "whatsapp_business_account" }) });
  const res = await worker.fetch(req, env());
  assert.equal(res.status, 401);
});
test("owner API rejects requests without Firebase bearer token", async () => {
  const req = new Request("https://bridge.example/api/messages");
  const res = await worker.fetch(req, env());
  assert.equal(res.status, 401);
});
test("CORS only reflects the configured owner origin", async () => {
  const req = new Request("https://bridge.example/health", { headers: { Origin: "https://evil.example" } });
  const res = await worker.fetch(req, env());
  assert.equal(res.headers.get("access-control-allow-origin"), "null");
});
