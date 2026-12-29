# Architecture and data-protection plan

## Components
1. Web UI: current static site and Command Center.
2. API gateway (future): HTTPS entry point, authentication, request limits, schema validation.
3. C++ application core: domain services and orchestration; no direct browser exposure.
4. Integration bridges: narrow interfaces for Firestore, Google Places/Search Console, and approved messaging providers.
5. Data layer: Firestore for customer and lead records; SQLite only for local development/cache where appropriate.
6. Observability: structured logs without secrets or unnecessary personal data, health checks and audit events.

## Bridges
- UI -> API: versioned JSON over HTTPS; short-lived authenticated sessions.
- API -> C++ core: in-process calls initially; internal RPC only if scaling requires it.
- C++ -> Firestore: server-side Firebase Admin credentials from environment/secret manager, never committed.
- C++ -> external APIs: provider adapters with timeouts, retry/backoff, quotas and explicit consent/policy checks.
- GitHub Actions -> deployment: CI identity with minimum permissions; no production data in artifacts.

## Data protection
- Classify data: public business facts, customer contact data, operational records, secrets.
- Keep personal/customer data out of Git history and static assets. GitHub is not the customer database.
- Firestore rules: deny by default; authenticate owner; validate ownership and allowed fields. Admin SDK bypasses rules, so backend authorization is mandatory.
- Encrypt transport with TLS; rely on managed at-rest encryption and restrict project IAM.
- Minimize collection and retention; log record IDs rather than phone numbers; redact tokens and request bodies.
- Back up Firestore and verify restore. Define retention and deletion workflows.
- Rotate any credential that was ever committed; deleting a file alone does not invalidate exposed keys.

## Migration phases
A. Inventory and backup (read-only).
B. Remove secrets/customer data from tracked files only after owner approval; rotate exposed credentials.
C. Implement API/auth boundary and Firestore access policy.
D. Port one service at a time with contract tests.
E. Shadow-run and compare results; switch traffic only after acceptance.
F. Monitor, rollback, then retire legacy code in a separate approved change.

## Explicit non-goals for this foundation
No live API keys, no Firebase project changes, no customer-data migration, no deletion of Git history, and no changes to main.
