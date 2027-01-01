# M3ALEM-PRO — Tool catalog and integration decisions
Updated: 2027-01-01
Scope: shortlist for the secure agent platform; catalog is not proof of installation.

## Existing tools already in use
| Tool | Current role | Decision |
|---|---|---|
| GitHub + GitHub Actions | Source control and CI | Keep as the control plane and quality gate |
| Firebase Auth + Firestore | Owner authentication and application data | Keep; harden rules and add Emulator tests |
| GitHub Pages | Public static site | Keep for public site only; not a persistent agent host |
| Python SEO workspace | Local crawler and tests | Keep; add tests and read-only Search Console integration later |

## Recommended minimal stack
| Layer | Preferred | Alternative / defer | Reason |
|---|---|---|---|
| Orchestration | Start with GitHub Actions + small explicit task runner | LangGraph later if stateful multi-step orchestration is justified; CrewAI only after a bounded POC | Avoid installing a framework before the tasks and approval model are proven |
| Coding agent | OpenHands in isolated disposable workspace | Aider or OpenCode for supervised lightweight coding; SWE-agent as a benchmark | No production credentials; branch-only patch output |
| Browser QA | Playwright for deterministic CI; Browser Use for exploratory read-only QA | Skyvern only if a measured workflow gap exists; Stagehand is another browser abstraction | Do not run several overlapping browser agents |
| Workflow automation | n8n self-hosted after a secure host is available | Existing GitHub Actions for scheduled repository tasks | n8n is useful for business integrations but adds an exposed service to secure |
| Model serving | Ollama for local proof of concept if hardware supports it | Hosted model endpoint only with user-authorized account and strict data policy; vLLM for GPU server scale | No model endpoint or hardware has been provisioned |
| Model gateway | LiteLLM only when multiple model providers are actually needed | Defer | Centralized budgets, routing and credential boundary; adds complexity |
| State / memory | Existing Firestore for business records; Postgres/pgvector only for future agent state/search if needed | Qdrant only if vector retrieval is demonstrated | Do not duplicate operational data stores |
| Observability | Structured logs + GitHub Actions summaries first | OpenTelemetry and Sentry after persistent runtime exists | No runtime to monitor yet |
| Browser profile | Separate test profile with no private account sessions | Production profile only after explicit scoped approval | Keep Meta/Google private accounts isolated |

## Updated research corrections (2027-01-01)\n- OpenHands: use the maintained Agent Canvas / Docker sandbox path; do not build on the legacy CLI.\n- AutoGen: archived by Microsoft on 2026-11-20; excluded for new production work. Evaluate Microsoft Agent Framework only if a Microsoft-centric runtime is desired.\n- n8n: Community self-hosting uses the Sustainable Use License; customer-configurable workflow editor/API/MCP or hosted/white-label service can require a commercial license. This is material to any future SaaS resale.\n- LangGraph is the stronger candidate when durable state and explicit human approval checkpoints are required; start with deterministic GitHub Actions first.\n\n## Explicitly not selected for first deployment
- Dify, Flowise, Langflow: overlapping visual AI workflow products; choose one only if non-developers need a visual builder.
- Skyvern + Browser Use + Stagehand together: overlapping browser automation; keep Playwright + one agent.
- Qdrant plus pgvector: duplicate vector stores; add neither until a retrieval use case is proven.
- vLLM on a phone or CPU-only host: unsuitable as a default phone-first install.
- Multiple coordinators (CrewAI + LangGraph + AutoGen): unnecessary and harder to secure.

## Candidate open-source projects to verify before adoption
- OpenHands: https://github.com/All-Hands-AI/OpenHands
- LangGraph: https://github.com/langchain-ai/langgraph
- CrewAI: https://github.com/crewAIInc/crewAI
- AutoGen: https://github.com/microsoft/autogen
- Aider: https://github.com/Aider-AI/aider
- SWE-agent: https://github.com/SWE-agent/SWE-agent
- Browser Use: https://github.com/browser-use/browser-use
- Playwright: https://github.com/microsoft/playwright
- Skyvern: https://github.com/Skyvern-AI/skyvern
- Stagehand: https://github.com/browserbase/stagehand
- n8n: https://github.com/n8n-io/n8n
- Dify: https://github.com/langgenius/dify
- Flowise: https://github.com/FlowiseAI/Flowise
- Langflow: https://github.com/langflow-ai/langflow
- Ollama: https://github.com/ollama/ollama
- vLLM: https://github.com/vllm-project/vllm
- LiteLLM: https://github.com/BerriAI/litellm
- Qdrant: https://github.com/qdrant/qdrant
- Sentry: https://github.com/getsentry/sentry
- OpenTelemetry: https://github.com/open-telemetry

Licensing, current release health, security advisories, supported hardware and exact resource requirements must be checked against each project's official current documentation before installation. This shortlist is not a blanket endorsement.

## Deployment prerequisites
- Separate always-on Linux host or VPS; GitHub Pages cannot run persistent agent services.
- Docker/Compose, patch-only GitHub credentials, non-production test environment.
- Secrets injected from a host secret store or environment; never in repository files or frontend code.
- Private-by-default network, authenticated webhook, replay protection, rate limiting, audit logs and per-agent allowlists.
- A user-approved model provider or adequate local CPU/GPU/RAM. No such host or provider is currently connected.

## Phased rollout
1. Complete repo/security/QA baseline (reports in `agents/reports/`).
2. Verify candidate versions/licences and run tests on disposable host.
3. Install one coding agent and one browser QA path in isolated containers.
4. Add coordinator only when task lifecycle requires it; initially keep human approval in GitHub PRs.
5. Add n8n and business integrations after privacy/consent and account scopes are reviewed.
6. Add monitoring, backups and disaster recovery before any production write access.

## Security policy
Agents may inspect public repo content and produce proposed patches. They may not read/print secrets, access private Meta/Google sessions, send customer messages, spend money, modify production Firebase data/rules, deploy, merge to main, or delete/migrate records without separate explicit approval.
