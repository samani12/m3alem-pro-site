# M3ALEM-PRO Meta Bridge

A minimal Cloudflare Worker backend for the existing Meta app. It keeps Meta credentials server-side and accepts only the verified Firebase owner account.

## Current implementation
- WhatsApp webhook GET challenge verification.
- WhatsApp webhook POST HMAC-SHA256 signature verification using the Meta App Secret.
- Inbound messages and delivery statuses stored in Cloudflare D1.
- Owner-only inbox API using Firebase ID-token validation against Firebase Identity Toolkit.
- Single-recipient text reply endpoint, restricted to the WhatsApp 24-hour customer-service window.
- No bulk messaging, ads, third-party access, or automatic outbound marketing.

## Deployment
The repository includes a guarded manual GitHub Actions workflow at `.github/workflows/deploy-meta-bridge.yml`. It finds or creates the D1 database, applies `schema.sql`, configures Worker secrets when supplied, and deploys the Worker. It does not change DNS or billing.

Add these repository Actions secrets under Settings → Secrets and variables → Actions:
- `CLOUDFLARE_API_TOKEN`: a scoped API token with Account D1 Edit and Workers Scripts Edit permissions for this account.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID (not a password or API token).

For a fully connected WhatsApp bridge, also add all five application secrets:
- `META_APP_SECRET`
- `WHATSAPP_VERIFY_TOKEN`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `FIREBASE_WEB_API_KEY`

The workflow refuses a partial set of application secrets. If none are supplied, it can deploy a safe Worker shell, but WhatsApp/Firebase features remain unavailable. Run the workflow manually from GitHub Actions → Deploy M3ALEM-PRO Meta Bridge → Run workflow. Never put secret values in source code, issues, or chat.
5. In Meta Developers → WhatsApp → Configuration, set Callback URL to `https://<worker-subdomain>.workers.dev/webhooks/whatsapp`, Verify Token to the exact `WHATSAPP_VERIFY_TOKEN`, then subscribe to the `messages` webhook field.
6. Use the real phone-number ID for the existing Morocco WhatsApp number, not the Meta sample test number. Generate an appropriate owner-controlled token for that WABA; never paste it into chat.
7. Test webhook verification and one inbound message before adding the endpoint to the Command Center.

## Important limitations
- This source does not deploy itself. A Cloudflare account, Worker deployment and D1 binding are required.
- The existing Meta app currently has a sample US test number configured for its development "Try it out" flow. That is not the user's production Moroccan WhatsApp number. Do not use its sample phone-number ID for M3ALEM-PRO.
- The real WABA/phone number token and phone-number ID have not yet been retrieved or configured.
- Production webhooks and real-customer messaging require the relevant Meta app/business setup and Meta policy compliance. The app remains in Development mode until the owner explicitly approves publication.
- Instagram and Facebook Page APIs are not enabled by this Worker yet. Do not display them as connected until their product setup and permissions are verified.
