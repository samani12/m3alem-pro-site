# M3ALEM-PRO Meta Bridge

A minimal Cloudflare Worker backend for the existing Meta app. It keeps Meta credentials server-side and accepts only the verified Firebase owner account.

## Current implementation
- WhatsApp webhook GET challenge verification.
- WhatsApp webhook POST HMAC-SHA256 signature verification using the Meta App Secret.
- Inbound messages and delivery statuses stored in Cloudflare D1.
- Owner-only inbox API using Firebase ID-token validation against Firebase Identity Toolkit.
- Single-recipient text reply endpoint, restricted to the WhatsApp 24-hour customer-service window.
- No bulk messaging, ads, third-party access, or automatic outbound marketing.

## Required Cloudflare setup (not performed by this repository change)
1. Create a Cloudflare Worker named `m3alem-pro-meta-bridge` and a D1 database named `m3alem-pro-meta` on the owner's Cloudflare account.
2. Replace `database_id` in `wrangler.toml` with the real D1 ID, then run `wrangler d1 execute m3alem-pro-meta --file=schema.sql`.
3. Set secrets with `wrangler secret put`: `META_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `FIREBASE_WEB_API_KEY`.
4. Deploy with `wrangler deploy`. Do not put secrets in GitHub or the browser.
5. In Meta Developers → WhatsApp → Configuration, set Callback URL to `https://<worker-subdomain>.workers.dev/webhooks/whatsapp`, Verify Token to the exact `WHATSAPP_VERIFY_TOKEN`, then subscribe to the `messages` webhook field.
6. Use the real phone-number ID for the existing Morocco WhatsApp number, not the Meta sample test number. Generate an appropriate owner-controlled token for that WABA; never paste it into chat.
7. Test webhook verification and one inbound message before adding the endpoint to the Command Center.

## Important limitations
- This source does not deploy itself. A Cloudflare account, Worker deployment and D1 binding are required.
- The existing Meta app currently has a sample US test number configured for its development "Try it out" flow. That is not the user's production Moroccan WhatsApp number. Do not use its sample phone-number ID for M3ALEM-PRO.
- The real WABA/phone number token and phone-number ID have not yet been retrieved or configured.
- Production webhooks and real-customer messaging require the relevant Meta app/business setup and Meta policy compliance. The app remains in Development mode until the owner explicitly approves publication.
- Instagram and Facebook Page APIs are not enabled by this Worker yet. Do not display them as connected until their product setup and permissions are verified.
