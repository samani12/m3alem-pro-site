# M3ALEM-PRO COMMAND CENTER — Meta Integration Mission

## Objective
Integrate the existing M3ALEM-PRO Meta assets into the private owner Command Center. This is an operational integration, not an advertising project.

## Authoritative existing assets
- Meta app: M3ALEM-PRO COMMAND CENTER
- App ID: 1911389519992798
- Existing Meta Business Portfolio: M3ALEM-PRO COMMAND CENTER (Business ID 2018735078256555)
- Existing Facebook Page: M3alem-pro (ID 106975837861663)
- Existing Instagram account: @m3alem_pro (Profile ID 17841403101385809)
- Existing WhatsApp Business Account: 1094334766472171
- Existing WhatsApp number: +212 632-280240
- Owner contact: karimsoftnets1@gmail.com
- Existing web app: /command-center/ (GitHub Pages)
- Existing Firebase project: gen-lang-client-0583328229
- Existing Firestore database: ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca

## Non-negotiable guardrails
1. Use only the existing app, Business Portfolio, Page, Instagram account, WABA and phone number. Never create duplicate Meta assets.
2. Do not connect, invite, grant access to, or mention ABoujad. Do not grant any third party access.
3. No ads, ad accounts, pixels, campaigns, billing for ads, or paid promotion.
4. Never place App Secret, access tokens, refresh tokens, webhook verify tokens, Firebase service-account keys, or private customer data in Git, GitHub Pages, browser JavaScript, logs, issues, or chat.
5. Store credentials only in the selected backend's encrypted secret manager/environment. Use least privilege, token rotation, and owner-only access.
6. Do not send unsolicited bulk messages. WhatsApp automation is for inbound customer conversations and permitted, policy-compliant follow-ups only; respect opt-in, templates, quality limits, opt-outs and Meta policies. Human approval is required for any outbound campaign or bulk send.
7. Do not publish the Meta app, request App Review, submit business verification, add payment methods, change account ownership, or change existing asset access without explicit owner approval.
8. Do not alter main directly. Work only on this feature branch and submit a reviewable PR after tests. Do not expose secrets in test fixtures.

## Permission plan — request only what the product uses
### WhatsApp Cloud API
- whatsapp_business_management
- whatsapp_business_messaging
- business_management (only where required to discover/select the owner's WABA and assets)

### Facebook Page and Instagram
- pages_show_list
- pages_read_engagement
- pages_manage_metadata (only for Page webhook subscription/management)
- instagram_basic
- instagram_manage_messages (only if inbox handling is implemented)
- instagram_manage_comments (only if comment moderation/replies are implemented)
- instagram_content_publish (only if owner-approved publishing is implemented)

Do not request email, manage_app_solution, whatsapp_business_manage_events, ads_management, business_management extensions, or any other scope unless a documented feature proves it necessary. Meta app permissions being listed as available is not the same as an owner granting consent or Meta approving Advanced Access. Record each scope's access level, review requirements and test status. Never claim a permission is granted until verified in Meta.

## Required product behavior
### Owner dashboard
- Show connection status separately for WhatsApp, Facebook Page and Instagram.
- Show last successful sync, token expiry/health (never token value), webhook health and actionable errors.
- Owner-only settings page with connect/disconnect and revoke instructions.
- Audit log for connect/disconnect, inbound message events, outbound sends and configuration changes.

### WhatsApp
- Receive inbound messages and delivery/read status through a verified webhook.
- Verify webhook challenge securely and validate request signatures where supported.
- Store message metadata and customer conversation records in Firestore with strict owner-only access.
- Display inbox, customer name/number, message, timestamp and status.
- Allow owner to reply to an inbound conversation from the dashboard; enforce WhatsApp's service window and approved templates where applicable.
- No automated marketing blast. Add opt-out handling and duplicate/idempotency protection.

### Facebook Page and Instagram
- Connect only the existing Page and linked professional Instagram account.
- Read permitted Page/Instagram profile and inbox/comment data only after owner consent and Meta approval.
- Any post, comment reply, DM reply, or profile mutation must be explicit, auditable and owner-controlled until a separate automation policy is approved.
- No ads functionality.

### Security and architecture
- Keep GitHub Pages frontend static and public-safe.
- All Meta Graph API calls and webhook verification run server-side.
- Use a backend that supports HTTPS webhooks, secret storage, rate limiting and logs. First inspect existing Firebase/hosting capabilities and billing status; do not enable paid services or incur charges.
- Enforce Firebase Authentication and owner authorization server-side, not only in the UI.
- Add Firestore collections with least-privilege rules; do not weaken existing rules. Separate Meta credentials from customer data.
- Validate webhook signatures, input schemas, permissions and ownership; redact PII/tokens from logs.
- Use idempotency keys, retry/backoff, rate limits and dead-letter/error handling.
- Add CSRF/state/PKCE protection to OAuth flows as applicable, exact redirect URI allowlists, HTTPS only and secure cookie/session handling.
- Keep API version configurable and documented; do not hardcode secrets or rely on browser localStorage for credentials.

## Deliverables
1. Architecture and deployment decision with a zero-cost-first option and explicit billing check.
2. OAuth connect flow for the existing Meta app and owner assets.
3. Secure webhook endpoint and subscription setup instructions.
4. WhatsApp inbox and owner reply interface integrated into Command Center.
5. Page/Instagram connection status and supported read/inbox functions.
6. Tests for webhook verification, signature validation, authorization, token storage, idempotency, opt-out and failure handling.
7. Updated privacy policy and data deletion instructions only after verifying actual data flows and retention behavior.
8. Meta App Review permission matrix and screencast/test instructions, but do not submit for review or publish without owner approval.
9. Deployment report with exact verified status; distinguish implemented, awaiting owner action, awaiting Meta review and blocked by billing.

## Acceptance criteria
- Existing owner login remains functional.
- No credentials or customer data are exposed in public repository or client bundle.
- Inbound WhatsApp test message reaches the dashboard exactly once.
- Owner can reply to a test conversation through the secured backend, and delivery status is recorded.
- Unauthorized users cannot read messages, customers, tokens or settings.
- Facebook Page and Instagram status is accurately reported; no unsupported capabilities are represented as active.
- No ads, no third-party access, no changes to main until PR review, and no paid service enabled without approval.

## Current known blockers (from read-only Meta app inspection)
- App is unpublished; WhatsApp use case is Ready for testing.
- Facebook Login for Business product and one configuration exist.
- WhatsApp permissions currently ready for testing: business_management, public_profile, whatsapp_business_management, whatsapp_business_messaging.
- Webhook callback and verify token are not configured.
- Instagram Graph API / Page integration is not yet configured in this app.
- App Basic Settings are incomplete (including policy URL and app details).
- Production setup, business verification and App Review are not complete.
- The repository already has a privacy-policy page, but it currently does not document Meta API processing; review and update it only after implementation details are confirmed.
- Existing Command Center has Firebase owner authentication and client/job data handling; Meta integration is not yet present.
