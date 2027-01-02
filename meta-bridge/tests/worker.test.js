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


test("valid signed webhook stores each inbound message once", async () => {
  const inserted = [];
  const database = {
    prepare(sql) {
      return {
        values: [],
        bind(...values) { this.values = values; return this; },
        async run() { inserted.push({ sql, values: this.values }); return {}; },
        async all() { return { results: [] }; },
        async first() { return null; },
      };
    },
  };
  const payload = {
    object: "whatsapp_business_account",
    entry: [{ changes: [{ value: {
      contacts: [{ wa_id: "212632280240", profile: { name: "Client test" } }],
      messages: [{ id: "wamid.test-1", from: "212632280240", type: "text", text: { body: "Bonjour" }, timestamp: "1800000000" }],
    } }] }],
  };
  const raw = new TextEncoder().encode(JSON.stringify(payload));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("test-app-secret"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, raw));
  const signature = "sha256=" + [...digest].map(x => x.toString(16).padStart(2, "0")).join("");
  const req = new Request("https://bridge.example/webhooks/whatsapp", {
    method: "POST", headers: { "x-hub-signature-256": signature }, body: raw,
  });
  const res = await worker.fetch(req, env({ DB: database }));
  assert.equal(res.status, 200);
  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].values[0], "wamid.test-1");
  assert.equal(inserted[0].values[1], "212632280240");
  assert.equal(inserted[0].values[2], "Client test");
  assert.equal(inserted[0].values[4], "Bonjour");
});

test("owner API accepts only a verified owner Firebase identity", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    assert.match(String(url), /identitytoolkit\.googleapis\.com/);
    const body = JSON.parse(init.body);
    assert.equal(body.idToken, "valid-owner-token");
    return new Response(JSON.stringify({ users: [{
      email: "karimsoftnets1@gmail.com", emailVerified: true, disabled: false,
    }] }), { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    const req = new Request("https://bridge.example/api/messages", {
      headers: { Authorization: "Bearer valid-owner-token" },
    });
    const res = await worker.fetch(req, env());
    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).messages, []);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("WhatsApp reply is rejected when the 24-hour service window is closed", async () => {
  const database = {
    prepare() {
      return {
        bind() { return this; },
        async first() { return { created_at: 1000 }; },
        async run() { return {}; },
        async all() { return { results: [] }; },
      };
    },
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("Meta must not be called"); };
  try {
    const req = new Request("https://bridge.example/api/whatsapp/send", {
      method: "POST",
      headers: { Authorization: "Bearer valid-owner-token", "content-type": "application/json" },
      body: JSON.stringify({ to: "212632280240", text: "Bonjour" }),
    });
    // Make Firebase owner verification succeed; the old timestamp is far outside 24 hours.
    globalThis.fetch = async (url) => {
      if (String(url).includes("identitytoolkit.googleapis.com")) {
        return new Response(JSON.stringify({ users: [{
          email: "karimsoftnets1@gmail.com", emailVerified: true, disabled: false,
        }] }), { status: 200 });
      }
      throw new Error("Meta must not be called");
    };
    const res = await worker.fetch(req, env({
      WHATSAPP_ACCESS_TOKEN: "test-token",
      WHATSAPP_PHONE_NUMBER_ID: "test-phone-id",
      DB: database,
    }));
    assert.equal(res.status, 409);
    assert.equal((await res.json()).error, "service_window_closed_use_approved_template");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
