# MP-002 — Initial threat model
Status: **source review only**. No penetration test, live Firebase inspection, or production change was performed.

## Assets
- Owner account and Firebase Authentication session.
- Firestore `leads`, `clients`, `jobs` records (may contain personal/customer data).
- Firebase service-account private key and third-party API credentials in GitHub Actions secrets.
- GitHub repository, branch protections, workflow permissions and build artifacts.
- Browser localStorage copies of client/intervention data.
- WhatsApp/Meta and Google Business account sessions (not connected to agent runtime in this repository).

## Trust boundaries
- Public GitHub repository / GitHub Pages vs owner-only browser UI.
- Browser JavaScript vs Firebase Auth and Firestore security rules.
- GitHub-hosted workflow runners vs GitHub Actions secrets.
- Future agent runtime vs repository content, external webpages and customer data.
- Human-approved actions vs autonomous agent proposals.

## Findings and risks
| ID | Risk | Evidence | Severity | Required mitigation |
|---|---|---|---|---|
| SEC-01 | Customer data can remain in browser localStorage | `command-center/index.html` stores clients/jobs in localStorage | High | Minimize local PII, clear on logout/shared devices, document device risk; consider encrypted/short-lived cache only if key management is sound |
| SEC-02 | Firestore rules authorize by owner email and verification only | `firestore.rules` checks authenticated, verified owner email; collection rules permit all reads/writes for allowed collections | High | Add schema/type/size validation and immutable ownership checks; test rules in Emulator before deployment |
| SEC-03 | Legacy prospect data may be embedded in public source | `FIREBASE_SECURITY_SETUP.md` explicitly warns legacy seed data remains in `leads.html` | High | Inspect exact seed block; remove only after verified Firestore migration and owner-approved backup; do not re-publish PII |
| SEC-04 | Service-account key is high-impact if leaked | Workflows use `FIREBASE_SERVICE_ACCOUNT_JSON` | Critical if exposed | Keep only in GitHub Actions secrets; rotate immediately if exposure suspected; least-privilege service account |
| SEC-05 | Browser UI auth gate is not a substitute for server-side rules | UI hides content until auth, while actual protection is Firestore rules | Medium | Maintain deny-by-default rules and verify every collection/path in Emulator |
| SEC-06 | Future agents may ingest prompt-injection content from issues, webpages and repository files | Planned repo/browser agents; untrusted content boundaries not yet implemented | High | Treat all retrieved content as data, sandbox tools, no secret access, branch-only write scope, human approval for external actions |
| SEC-07 | Data sync lacks visible conflict/tombstone strategy | Command Center merges local and remote lists then batch-writes current snapshot | Medium | Define source-of-truth and deletion/conflict semantics; test concurrent edits and offline restore before enabling agents |
| SEC-08 | Broad workflow secrets could be exposed by unsafe future workflows | Existing workflows use secrets in CI | High | Pin third-party actions to reviewed SHAs, least permissions, avoid untrusted PR secret exposure, mask and never echo secret values |

## Existing positive controls
- Firestore rules are deny-by-default outside explicitly named collections.
- Owner check requires a verified Firebase email.
- Workflows declare read-only repository permissions where inspected.
- Public lead finder workflow states it does not automatically send WhatsApp messages.
- Agent policy says read-only first, branch-only code changes, and human approval for production, account, outreach, payment, deletion and migration actions.

## Agent permissions proposal
- Coordinator: read task metadata and reports; cannot directly deploy or contact customers.
- Repository engineer: isolated worktree/branch, no production credentials, no access to secret values.
- Security/QA/SEO agents: read-only by default; patch proposals through PR.
- Browser agent: public site/test environment only; no private account sessions unless explicitly authorized.
- Runtime: no public inbound port by default; authenticated webhook, signature validation, replay protection, rate limiting, audit log and per-tool allowlist.

## Required verification before deployment
1. Firebase Emulator rules tests for allowed owner, unverified owner, other signed-in user, unauthenticated user, malformed records and unknown collections.
2. Secret-scanning and dependency/action review.
3. Remove or migrate any public prospect PII only with a verified backup and approved change.
4. Test local/cloud conflict, offline behavior, deletion and recovery using synthetic data.
5. Prompt-injection tests with hostile README, issue, webpage and tool-output content.
6. No agent production write scope until all P0/P1 findings are closed.

## Explicit non-actions
No secrets were read, printed, rotated or changed. No Firestore rules were deployed. No production records were accessed or changed.
