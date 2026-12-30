# M3ALEM-PRO CYBER DEFENSE ARMY — V1 foundation

## Status
This is a **design and policy foundation**, not an active security operations center. No scanner, exploit, external network probe, credential test, or remediation action is run by this repository.

## Mission
Protect M3ALEM-PRO's own code, Firebase configuration, GitHub automation, Command Center, and AI/MCP integrations. Security testing is limited to assets explicitly owned or authorized by the owner.

## Command structure
- **Supreme Security Commander** — policy coordination and consolidated reporting; cannot grant itself permissions.
- **Red Team (controlled validation)** — reviews approved test plans and runs only non-destructive checks against an explicitly allowlisted staging target.
- **Blue Team** — reviews repository changes, dependency alerts, workflow configuration, Firebase rules, and audit events.
- **Purple Team** — maps findings to defensive controls and verifies fixes.
- **AI Security Team** — checks prompt-injection boundaries, tool permissions, secret handling, and agent output.
- **Guardian per agent** — enforces that agent's tool allowlist, data scope, action limits, and approval requirements.

## V1 agents
1. Repository Auditor
2. Dependency & Supply-chain Auditor
3. Firebase Rules Auditor
4. GitHub Actions Auditor
5. Web Configuration Auditor
6. AI / Prompt-Injection Auditor
7. MCP Tool Permission Auditor
8. Incident Triage & Reporting Agent

Each agent is registered in `agent-registry.json`. Every agent starts **disabled** until its implementation, tests, data scope, and owner approval are reviewed.

## Safe operating rules
- Default deny: an agent may use only explicitly listed read-only tools.
- No production scans, exploitation, credential stuffing, brute force, persistence, lateral movement, or data exfiltration.
- No external target is in scope. A future test target must be owner-approved and represented by an exact hostname plus an expiry.
- No automatic writes to GitHub, Firebase, DNS, hosting, or customer records.
- Findings may be drafted automatically; fixes and deployments require owner approval.
- Never read, print, commit, or transmit secret values. Secret names may be checked; secret contents must not be exposed.
- A Guardian cannot modify its own policy, enable itself, or broaden its permissions.
- Logs should record event type, agent ID, decision, timestamp, and redacted evidence. Do not log credentials or customer personal data.
- Emergency stop means disable agent execution and integrations; it must not delete data.

## Planned delivery phases
- **Phase 1 (this branch):** architecture, registry, deny-by-default policy, static policy validator, CI checks.
- **Phase 2:** read-only repository and Firebase configuration auditors with fixture-based tests.
- **Phase 3:** isolated staging-only web checks and AI-agent security tests.
- **Phase 4:** owner approval gateway, tamper-evident audit trail, and emergency stop.
- **Phase 5:** operational dashboard and scheduled reports after hosting and credentials are reviewed.

## Deployment boundary
GitHub Pages is static hosting and cannot run a trusted backend, protect server-side secrets, or enforce privileged actions. The policy validator in this branch is a CI guardrail, not an authentication system. A future execution service must run in a trusted backend with short-lived credentials, strict server-side authorization, and owner-controlled approvals.

## Acceptance criteria
- Policy validator passes.
- Every agent is disabled by default.
- All declared tools are read-only.
- Any proposed write, scan, deploy, or external target is denied until a separate owner-approved control exists.
- No existing production data or secrets are modified by this phase.
