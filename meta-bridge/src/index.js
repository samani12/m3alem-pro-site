const META_GRAPH_VERSION = "v27.0";
const OWNER_EMAIL = "karimsoftnets1@gmail.com";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
function hex(bytes) {
  return [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
}
async function hmacSha256(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, value));
}
function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = origin === env.OWNER_ORIGIN ? origin : "null";
  return {
    "access-control-allow-origin": allowed,
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "Authorization,Content-Type",
    "vary": "Origin",
  };
}
async function owner(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  const idToken = auth.slice(7);
  if (!idToken || idToken.length > 5000) return false;
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(env.FIREBASE_WEB_API_KEY)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) return false;
  const data = await response.json();
  const user = data.users?.[0];
  return !!user && (user.email || "").toLowerCase() === OWNER_EMAIL && user.emailVerified === true && user.disabled !== true;
}
async function saveWebhook(payload, env) {
  const entries = payload.entry || [];
  for (const entry of entries) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const contacts = value.contacts || [];
      const contactByWa = new Map(contacts.map(c => [c.wa_id, c.profile?.name || ""]));
      for (const message of value.messages || []) {
        const from = message.from || "";
        const name = contactByWa.get(from) || "";
        const body = message.text?.body || message.button?.text || message.interactive?.button_reply?.title || message.type || "Media message";
        await env.DB.prepare("INSERT OR IGNORE INTO messages (message_id, wa_id, contact_name, direction, message_type, body, status, created_at) VALUES (?, ?, ?, 'inbound', ?, ?, 'received', ?)")
          .bind(message.id, from, name, message.type || "unknown", body.slice(0, 4000), Number(message.timestamp) || Math.floor(Date.now() / 1000)).run();
      }
      for (const status of value.statuses || []) {
        await env.DB.prepare("UPDATE messages SET status = ?, updated_at = ? WHERE message_id = ?")
          .bind(status.status || "unknown", Math.floor(Date.now() / 1000), status.id).run();
      }
    }
  }
}
export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "m3alem-pro-meta-bridge", webhookConfigured: !!env.WHATSAPP_VERIFY_TOKEN, phoneConfigured: !!env.WHATSAPP_PHONE_NUMBER_ID, timestamp: new Date().toISOString() }, 200, headers);
    }
    if (url.pathname === "/webhooks/whatsapp" && request.method === "GET") {
      const mode = url.searchParams.get("hub.mode");
      const token = url.searchParams.get("hub.verify_token") || "";
      const challenge = url.searchParams.get("hub.challenge") || "";
      if (mode === "subscribe" && env.WHATSAPP_VERIFY_TOKEN && timingSafeEqual(token, env.WHATSAPP_VERIFY_TOKEN)) {
        return new Response(challenge, { status: 200, headers: { ...headers, "content-type": "text/plain", "cache-control": "no-store" } });
      }
      return new Response("Forbidden", { status: 403, headers });
    }
    if (url.pathname === "/webhooks/whatsapp" && request.method === "POST") {
      const raw = new Uint8Array(await request.arrayBuffer());
      if (raw.byteLength > 1024 * 1024) return json({ error: "payload_too_large" }, 413, headers);
      const signature = request.headers.get("x-hub-signature-256") || "";
      const expected = "sha256=" + await hmacSha256(env.META_APP_SECRET || "", raw);
      if (!env.META_APP_SECRET || !timingSafeEqual(signature, expected)) return json({ error: "invalid_signature" }, 401, headers);
      let payload;
      try { payload = JSON.parse(new TextDecoder().decode(raw)); } catch { return json({ error: "invalid_json" }, 400, headers); }
      if (payload.object !== "whatsapp_business_account") return json({ received: true }, 200, headers);
      try { await saveWebhook(payload, env); } catch { return json({ error: "storage_failed" }, 500, headers); }
      return json({ received: true }, 200, headers);
    }
    if (url.pathname.startsWith("/api/")) {
      if (!(await owner(request, env))) return json({ error: "unauthorized" }, 401, headers);
      if (url.pathname === "/api/messages" && request.method === "GET") {
        const rows = await env.DB.prepare("SELECT message_id, wa_id, contact_name, direction, message_type, body, status, created_at, updated_at FROM messages ORDER BY created_at DESC LIMIT 100").all();
        return json({ messages: rows.results || [] }, 200, headers);
      }
      if (url.pathname === "/api/whatsapp/send" && request.method === "POST") {
        if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) return json({ error: "whatsapp_credentials_not_configured" }, 503, headers);
        let input;
        try { input = await request.json(); } catch { return json({ error: "invalid_json" }, 400, headers); }
        const to = String(input.to || "").replace(/[^0-9]/g, "");
        const body = String(input.text || "").trim();
        if (!/^\d{8,15}$/.test(to) || !body || body.length > 4000) return json({ error: "invalid_message" }, 400, headers);
        const recent = await env.DB.prepare("SELECT created_at FROM messages WHERE wa_id = ? AND direction = 'inbound' ORDER BY created_at DESC LIMIT 1").bind(to).first();
        const now = Math.floor(Date.now() / 1000);
        if (!recent || now - Number(recent.created_at) > 86400) return json({ error: "service_window_closed_use_approved_template" }, 409, headers);
        const response = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
          method: "POST",
          headers: { authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`, "content-type": "application/json" },
          body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { preview_url: false, body } }),
        });
        const result = await response.json();
        if (!response.ok) return json({ error: "meta_send_failed", meta: { code: result.error?.code, type: result.error?.type, message: result.error?.message } }, 502, headers);
        const id = result.messages?.[0]?.id || crypto.randomUUID();
        await env.DB.prepare("INSERT OR IGNORE INTO messages (message_id, wa_id, direction, message_type, body, status, created_at) VALUES (?, ?, 'outbound', 'text', ?, 'sent', ?)")
          .bind(id, to, body, now).run();
        return json({ ok: true, messageId: id, status: "sent" }, 200, headers);
      }
      return json({ error: "not_found" }, 404, headers);
    }
    return json({ error: "not_found" }, 404, headers);
  },
};
