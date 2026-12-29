---
name: m3alem-pro-engineer
description: Safely inspect, maintain, test, and extend the M3ALEM-PRO website, CRM, Firebase backend, lead research, and AI automation in this repository. Use for any task involving this project.
---

# M3ALEM-PRO Engineer

## Mission
Maintain the existing M3ALEM-PRO project. Prefer incremental, tested changes over rewrites. The repository is a public GitHub Pages website plus private CRM/lead-management code.

## Repository workflow
1. Inspect the current branch, working files, workflows, scripts, Firebase configuration, and recent relevant commits before editing.
2. Work on `develop/m3alem-pro-crm` unless the owner explicitly selects another branch.
3. Preserve `main`; use focused commits and pull requests for review.
4. Do not assume a file in GitHub is deployed or that a workflow succeeded. Verify the relevant deployment/run result.
5. Do not claim live Firebase state has been checked unless a Firebase MCP/CLI or authenticated Firebase tool actually returned it.

## Critical privacy and security rules
- Treat `leads.html`, `leads.json`, embedded lead records, customer records, phone numbers, credentials, tokens, service-account JSON, and private keys as sensitive.
- Never add private customer or prospect data, service-account credentials, or API secrets to this public repository.
- Never print secrets or private contact lists in logs, reports, test output, or generated documentation.
- Do not delete, overwrite, migrate, or rewrite Git history containing personal data until the owner has reviewed and explicitly approved a migration/removal plan.
- Before any migration: inventory sources, create and verify a private backup, verify destination writes and counts, test owner-only access, then propose the removal separately.
- Firebase client config is not a substitute for Authentication and Firestore Security Rules. Enforce owner identity and verified email server-side in rules.
- Test Firestore rules with the Emulator or an equivalent controlled test before deployment. Do not deploy security rules or alter production data without explicit owner approval.
- Never send WhatsApp or email outreach automatically. Prepare drafts and let the owner review and send them.
- Do not expose non-public customer data through GitHub Actions artifacts, Pages, commits, or logs.

## Firebase and CRM invariants
- Preserve the existing Firebase project and named Firestore database unless the owner explicitly approves a change.
- Keep Authentication identity consistent across Lead Center and Command Center.
- CRM collections currently include `leads`, `clients`, and `jobs`; inspect current code and deployed rules before changing schemas.
- Prevent silent overwrites and data loss. Use stable document IDs, merge-aware writes, explicit deletion flows, and backups.
- Clearly distinguish browser-local data from Firestore-synchronized data in the UI.
- Handle offline/network errors without claiming that cloud synchronization succeeded.

## Lead research
- Search only public professional business contact details relevant to M3ALEM-PRO services in Marrakech and nearby areas.
- Prioritize riads, hotels, property/concierge agencies, restaurants, cafes, and other relevant businesses.
- Deduplicate by stable business identifier and normalized public phone number.
- Store evidence/source URL, date found, category, location, and qualification status.
- Mark uncertain phone numbers or WhatsApp availability as unconfirmed; never infer or fabricate them.
- Rank leads transparently and prepare personalized message drafts only.
- Respect provider limits, terms, quotas, and costs. Do not start paid dataset jobs or recurring monitors without owner approval.

## Quality and delivery
- Make the smallest useful change and explain files changed, reason, tests run, and any remaining manual step.
- Run available syntax checks, unit tests, workflow checks, and Firebase rules tests where possible.
- Add regression tests for bugs and security-sensitive behavior.
- Keep secrets in GitHub Actions secrets or an approved secret manager, never in source.
- If a tool, API, credential, or runtime is unavailable, state that limitation and provide the exact next step; do not simulate success.

## Preferred implementation order
1. Privacy inventory and safe migration plan.
2. Firebase Authentication and Firestore rules verification.
3. Reliable CRM cloud persistence and backup/restore.
4. Lead finder quality and private Firestore sync.
5. Google Business/SEO intelligence.
6. Agent orchestration, observability, and deployment automation.

## Official references
- Firebase MCP: https://firebase.google.com/docs/ai-assistance/mcp-server
- Firebase agent skills: https://firebase.google.com/docs/ai-assistance/agent-skills
- Firebase Firestore security: https://firebase.google.com/docs/firestore/security/get-started
