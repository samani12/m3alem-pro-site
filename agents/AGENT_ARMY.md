# M3ALEM-PRO Open-Source Agent Army

## Goal
Build a self-hosted, zero-subscription-first agent system for the existing M3ALEM-PRO repository. This branch is a planning/integration scaffold only; it does not claim that external agents have been installed or connected.

## Current repository baseline
- Public repository: `samani12/m3alem-pro-site`
- Default branch: `main`
- Existing static website, private Firebase-backed Command Center, Lead Center, Firestore rules, and GitHub Actions checks.
- Keep the current website and data paths working. Do not move secrets into Git.

## Agent roles and assignments

### 1. Coordinator — CrewAI (or LangGraph after a small proof of concept)
- Receive a task and split it into bounded subtasks.
- Assign work to the specialist agents below.
- Track status, evidence, files changed, tests, and blockers.
- Produce one final merged report and proposed patch set.
- Never publish, send customer messages, delete data, or change production settings autonomously.

### 2. Repository Engineer — OpenHands
- Inspect the repository and its tests before editing.
- Work only on a dedicated feature branch.
- Fix reproducible defects, add tests, and explain every changed file.
- Never access or print secrets; never modify GitHub secrets, Firebase credentials, production data, or the `main` branch.
- Submit changes as a pull request for review.

### 3. Browser Operator — Browser Use
- Perform read-only website QA on the public M3ALEM-PRO website and explicitly authorized test environments.
- Check links, forms, mobile layout, navigation, and visible errors.
- Do not sign in to Meta, Google, Firebase, or other private accounts unless a secure user-approved browser profile is configured.
- Do not send messages, submit ads, purchase, or change account settings.

### 4. Workflow Automation — Skyvern (optional; avoid duplicating Browser Use)
- Handle only browser workflows that Browser Use cannot reliably complete.
- Use test accounts and test data by default.
- Require explicit approval for any irreversible or externally visible action.

### 5. Local Model Runtime — Ollama
- Host supported open-weight models locally where hardware permits.
- Provide the model endpoint to the coordinator and specialist agents.
- Do not assume inference is free on hosted hardware; local compute, electricity, storage, and RAM/VRAM are still required.
- Keep model selection configurable; never hardcode API keys.

### 6. Quality Gate — GitHub Actions
- Run syntax, repository validation, and tests on every pull request.
- Add browser smoke tests only after the test environment and secrets are configured.
- Block merge on failed checks.

## Handoff and integration contract
Every agent must return:
1. Task ID and assigned role.
2. Repository branch and exact files inspected/changed.
3. Evidence (logs, test output, screenshots or URLs where appropriate).
4. Risks and unresolved blockers.
5. A patch or pull request; no direct production deployment.

The coordinator combines results only after checking that changes do not conflict, tests pass, and no secret or personal data is included.

## Security boundaries
- Never put `.env`, Firebase service-account JSON, access tokens, cookies, passwords, or private keys in Git.
- Use environment variables or a secret manager on the host.
- Start with read-only access. Grant write access only to a dedicated branch.
- Require human approval for production deploys, account changes, customer outreach, payment actions, deletion, and database migrations.
- Do not scrape behind logins or bypass access controls, CAPTCHAs, rate limits, or robots restrictions.
- Keep an audit log of agent actions.

## Deployment prerequisites (not yet configured)
The repository is hosted on GitHub Pages, which serves static files and cannot run persistent Python/Node agent services. A separate always-on host or local computer is required for CrewAI/OpenHands/Browser Use/Skyvern/Ollama. On a phone-only workflow, these agents cannot be installed as persistent services directly on the phone.

Required before runtime integration:
- A host with Docker and sufficient memory/CPU (GPU optional depending on model).
- A model endpoint (Ollama locally or a separately authorized provider).
- Secure environment variables and service credentials.
- A webhook/API endpoint between the Command Center and coordinator.
- A test environment and explicit access scopes.

## Implementation order
1. Prove Ollama + coordinator on a separate host.
2. Add OpenHands in isolated workspace with branch-only Git access.
3. Add Browser Use for read-only website QA.
4. Add Skyvern only if a test demonstrates a gap.
5. Connect GitHub Actions as the quality gate.
6. Add a protected Command Center API after authentication and authorization review.
7. Run end-to-end tests; then submit one consolidated pull request.

## Current status
- Planning scaffold: created on `agent-army-integration`.
- External agent services: not installed or connected yet.
- Main branch and production data: untouched.
