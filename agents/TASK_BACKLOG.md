# M3ALEM-PRO Agent Task Backlog

Branch: `agent-army-integration`
Rule: all work is isolated from `main`; tasks move to verified only with evidence.

## Execution status — 2027-01-01

| ID | Status | Evidence |
|---|---|---|
| MP-001 | Partially complete | `agents/reports/REPOSITORY_MAP.md`; source paths mapped; local runtime and some dependencies remain unknown |
| MP-002 | Source review complete; tests pending | `agents/reports/THREAT_MODEL.md`; no live Firebase or penetration test |
| MP-003 | Partially complete | `agents/reports/QA_BASELINE.md`; GitHub Actions code-check run #135 succeeded; other suites not yet verified |
| MP-004 | Source-level findings recorded | `agents/reports/DEFECT_REGISTER.md`; no live browser defects claimed |
| MP-005 | Source-level audit recorded | `agents/reports/SEO_AUDIT.md`; no live Search Console/ranking data |
| MP-015 | Initial tool shortlist recorded | `agents/TOOL_CATALOG.md`; hardware/licensing/current maintenance validation and research report pending |

## Sprint 0 — Baseline and safe foundations

| ID | Priority | Owner | Task | Deliverable | Acceptance |
|---|---|---|---|---|---|
| MP-001 | P0 | Coordinator + QA | Map repository, routes, data flows, dependencies, current CI and deployment | `agents/reports/REPOSITORY_MAP.md` | Partially complete; remaining unknowns explicitly listed |
| MP-002 | P0 | Security | Threat model Command Center, Lead Center, Firebase Auth and Firestore | `agents/reports/THREAT_MODEL.md` | Source review complete; emulator/live validation pending |
| MP-003 | P0 | QA | Establish baseline checks and critical user journeys | `agents/reports/QA_BASELINE.md` | One code-check run passed; full journey matrix pending |
| MP-004 | P1 | Principal Engineer | Identify and rank broken links, console errors, form issues and mobile defects | `agents/reports/DEFECT_REGISTER.md` | Source-level findings only; browser confirmation pending |
| MP-005 | P1 | SEO | Audit metadata, canonical URLs, sitemap, robots and structured data | `agents/reports/SEO_AUDIT.md` | Source audit complete; live measurement pending |

## Sprint 1 — Code and reliability

| ID | Priority | Owner | Task | Deliverable | Acceptance |
|---|---|---|---|---|---|
| MP-006 | P0 | Principal Engineer | Fix only confirmed P0/P1 defects from MP-004 | Small scoped code patch | Small patch, regression test, CI pass |
| MP-007 | P0 | Security | Review Firestore rules and frontend authorization assumptions | Proposed rules diff + test matrix | No permission broadening; no production rule change without approval |
| MP-008 | P1 | QA | Add automated smoke checks for public site and critical static routes | CI workflow/test scripts | Stable, deterministic, no production writes |
| MP-009 | P1 | Principal Engineer | Improve mobile layout, accessibility and form error/empty/loading states | UI patch | Keyboard and mobile viewport checks documented |
| MP-010 | P1 | SEO | Correct technical SEO defects and validate sitemap/robots | SEO patch | URLs and schema match verified site content |

## Sprint 2 — Lead operations

| ID | Priority | Owner | Task | Deliverable | Acceptance |
|---|---|---|---|---|---|
| MP-011 | P0 | Growth + Security | Review lead data model, access control, retention and duplicate behavior | Lead data spec | Data minimization and access rules documented |
| MP-012 | P1 | Principal Engineer | Add lead status lifecycle and validation only after MP-011 approval | Tested Lead Center patch | No data loss; duplicate and invalid input tests pass |
| MP-013 | P1 | Growth | Define dashboard metrics: new leads, qualified, contacted, booked, won, source and response time | KPI spec | Metric definitions and formulas unambiguous |
| MP-014 | P2 | Growth | Prepare consent-aware WhatsApp follow-up drafts and reminder workflow | Template library / draft workflow | No automatic bulk sending; human approval required |

## Sprint 3 — Agent runtime proof of concept

| ID | Priority | Owner | Task | Deliverable | Acceptance |
|---|---|---|---|---|---|
| MP-015 | P1 | Runtime Engineer | Compare local runtime options and minimum hardware requirements | Runtime decision note | Cost and limitations shown; no paid assumption hidden |
| MP-016 | P1 | Runtime Engineer | Build isolated local Docker Compose proof of concept for coordinator + model endpoint | Compose file and setup guide | Health checks work; secrets use env vars; no public exposure by default |
| MP-017 | P1 | Integration Engineer | Define coordinator API contract and signed webhook pattern | OpenAPI/API spec | Auth, replay protection, rate limits and error handling described |
| MP-018 | P2 | Principal Engineer | Add a protected Command Center agent-status view using mock data first | UI prototype | No secrets shown; no claim of live agent state until runtime exists |
| MP-019 | P2 | QA + Security | Test agent isolation, prompt-injection resistance and approval gates | Security test report | Untrusted repo/web content cannot override system policy |

## Sprint 4 — Consolidation
- Run all CI checks and review the complete diff.
- Resolve all critical/high findings.
- Produce a release report with verified, blocked, and deferred work.
- Open a draft PR to `main`; do not merge or deploy without human approval.

## First execution order
1. MP-006 and MP-007 after tests and security review.
2. MP-008 smoke checks.
3. MP-011 lead data and privacy specification.
4. MP-015/MP-016 runtime decision and isolated POC.
5. Keep main, production data, account permissions and outbound customer messaging untouched.
