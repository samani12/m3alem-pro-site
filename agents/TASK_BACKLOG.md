# M3ALEM-PRO Agent Task Backlog

Branch: `agent-army-integration`
Rule: all work is isolated from `main`; tasks move to verified only with evidence.

## Sprint 0 — Baseline and safe foundations

| ID | Priority | Owner | Task | Deliverable | Acceptance |
|---|---|---|---|---|---|
| MP-001 | P0 | Coordinator + QA | Map repository, routes, data flows, dependencies, current CI and deployment | `agents/reports/REPOSITORY_MAP.md` | Every claim links to a file/path or is marked unknown |
| MP-002 | P0 | Security | Threat model Command Center, Lead Center, Firebase Auth and Firestore | `agents/reports/THREAT_MODEL.md` | Assets, trust boundaries, threats, mitigations and residual risks listed |
| MP-003 | P0 | QA | Establish baseline checks and critical user journeys | `agents/reports/QA_BASELINE.md` | Reproducible test commands and pass/fail evidence |
| MP-004 | P1 | Principal Engineer | Identify and rank broken links, console errors, form issues and mobile defects | `agents/reports/DEFECT_REGISTER.md` | Each defect has steps, impact, evidence and priority |
| MP-005 | P1 | SEO | Audit metadata, canonical URLs, sitemap, robots and structured data | `agents/reports/SEO_AUDIT.md` | No invented business facts; issues mapped to exact pages |

## Sprint 1 — Code and reliability

| ID | Priority | Owner | Task | Deliverable | Acceptance |
|---|---|---|---|---|---|
| MP-006 | P0 | Principal Engineer | Fix only confirmed P0/P1 defects from MP-004 | Small scoped code patch | Regression test added; existing CI passes |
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
1. MP-001 repository map.
2. MP-002 threat model.
3. MP-003 QA baseline.
4. MP-004 defect register.
5. Only then implement the highest-confidence P0/P1 fixes.
