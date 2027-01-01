# MP-015 — Current tool research notes
Research date: 2027-01-01
Scope: official project repositories and documentation. This is a decision memo, not an installation record.

## Findings that change the shortlist

### Orchestration
- **LangGraph** is a low-level runtime for long-running stateful agents, with checkpoint persistence, resumability, streaming and human-in-the-loop controls. This is a good fit if M3ALEM-PRO needs explicit approvals and durable task state; it is more engineering work than a visual builder. Official docs: https://docs.langchain.com/oss/python/langgraph/overview and https://docs.langchain.com/oss/python/langgraph/persistence
- **CrewAI** remains a viable higher-level candidate with crews/flows, guardrails and human feedback; compare its actual runtime and deployment needs in a small POC before selecting it. Official docs: https://docs.crewai.com/
- **AutoGen must not be selected for a new production build**: Microsoft archived the repository on 2026-11-20 and explicitly says it is no longer maintained. Microsoft recommends its Agent Framework successor. Source: https://github.com/microsoft/autogen and https://github.com/microsoft/agent-framework

### Repository coding agents
- **OpenHands** remains a candidate, but its current docs identify Agent Canvas as the maintained local control center and warn that the legacy CLI is no longer actively maintained. Use the Docker sandbox path; never mount the production host or secrets into an agent workspace. Sources: https://github.com/OpenHands/OpenHands, https://docs.openhands.dev/overview/introduction, https://docs.openhands.dev/sdk/guides/agent-server/docker-sandbox
- **Aider** and **OpenCode** are lighter supervised coding alternatives. Select one only if a hands-on POC proves OpenHands too heavy for the available host.

### Browser automation
- **Playwright** should be the deterministic CI test foundation; its official docs support Chromium, Firefox and WebKit plus CI workflows. Source: https://playwright.dev/docs/intro and https://playwright.dev/docs/ci
- **Browser Use** can be an exploratory agent for public-site/test workflows; repository license is MIT. Source: https://github.com/browser-use/browser-use/blob/main/LICENSE
- Do not install Skyvern and Stagehand at the same time as Browser Use unless a specific browser workflow demonstrates a gap.

### Workflow automation and future commercial product
- **n8n Community self-hosting is not simply unrestricted open-source SaaS**. Its Sustainable Use License permits internal use and delivering workflow outputs to clients in certain cases, but if customers can configure workflows through the editor/API/MCP/agent, or if the product hosts n8n as a service/white-labels it, a commercial license is required. This matters if M3ALEM-PRO becomes a multi-tenant product. Source: https://support.n8n.io/article/can-i-use-your-license-for-my-use-case and https://docs.n8n.io/hosting/
- Keep GitHub Actions for repo automation now; defer n8n until there is a host and the licensing model is settled.

### Local model runtime
- **Ollama** supports multiple GPU backends, but model speed and quality depend on RAM/VRAM and model size. Do not promise that the Galaxy phone can host the agent army. Check the official hardware matrix before selecting a model/host. Source: https://docs.ollama.com/gpu
- **vLLM** is better suited to a GPU server and is not the default for a zero-budget, phone-first setup.
- A hosted model API may be simpler, but it is not necessarily free and requires user-approved provider credentials and a data-processing review.

### Model gateway and vector storage
- **LiteLLM** is useful when several providers, virtual keys or budget limits must be centrally controlled; it introduces a proxy and typically a database dependency for advanced key management. Sources: https://docs.litellm.ai/docs/proxy/virtual_keys and https://docs.litellm.ai/docs/proxy/key_budgets
- Existing Firestore remains the source of truth for business records. Do not add Qdrant or pgvector until there is a measured semantic-retrieval use case.

## Recommended architecture for this repository
1. Keep the public website static on GitHub Pages.
2. Keep Firebase Auth/Firestore for owner operations, after adding rules validation and data-integrity tests.
3. Keep GitHub Actions as the first orchestrator for bounded jobs and CI.
4. Add Playwright tests to CI.
5. When a separate Linux host exists, run one sandboxed coding agent (OpenHands Agent Canvas / Docker sandbox) with branch-only Git access.
6. Add LangGraph only if durable task state, retries and explicit approval checkpoints exceed what small deterministic workflows can manage.
7. Add one browser agent (Browser Use) only for exploratory test workflows; no private account login by default.
8. Add n8n later for business integrations after deciding whether this remains internal-only or becomes a customer-configurable SaaS product.

## Current blocker
No dedicated always-on host, Docker runtime, model endpoint, agent credentials, Playwright browser environment or secure test Firebase project was established in this execution. Therefore no agent services have been installed or started. GitHub Pages cannot host these persistent services.

## Installation gate
Before installation, confirm host OS/CPU/RAM/disk/GPU; pin reviewed image versions; isolate each workspace; keep services private; inject secrets at runtime; use test accounts and synthetic data; record logs; and require a human approval step before any external customer/account/production action.
