# MP-001 — Repository map
Status: **partially verified from GitHub source**. No local shell/container execution was performed.

## Repository and delivery
- Repository: `samani12/m3alem-pro-site`
- Working branch: `agent-army-integration`
- Public site: GitHub Pages at `https://samani12.github.io/m3alem-pro-site/`
- `README.md` says Pages publishes from `main` root. This branch is not production.
- Root is a static HTML/CSS site; no root `package.json` was found.

## Main areas
| Area | Files | Purpose / observed behavior |
|---|---|---|
| Public site | `index.html`, service pages, `style.css`, `robots.txt`, `sitemap.xml` | Static service pages, Marrakech local SEO |
| Owner Command Center | `command-center/index.html` | Firebase email/password gate; clients/jobs and finance summaries; localStorage plus Firestore sync |
| Lead Center | `leads.html` | Private owner-facing prospect workflow; Firestore scripts/workflows |
| Agent documentation | `agents/AGENT_ARMY.md`, `ELITE_TRAINING.md`, `TASK_BACKLOG.md`, `agent-manifest.json` | Roles, rules, training and task tracking |
| SEO intelligence | `m3-search-intelligence/` | Python local SEO crawler/opportunity tool and unittest suite |
| Automation | `scripts/` | Lead discovery, Firestore export/sync, outreach draft preparation, repository validation |
| CI | `.github/workflows/` | JS validation, site audit, Python tests, daily lead workflow, Firestore rules deployment, migration workflow |

## Data flow (verified at source level)
1. Public business pages are served as static content through GitHub Pages.
2. Command Center stores a local browser copy under localStorage key `m3alempro_command_center_v1`; after owner authentication it reads and writes Firestore collections `clients` and `jobs`.
3. Lead Center and lead automation use Firestore collection `leads`; scheduled lead workflow exports existing leads for deduplication, fetches public OpenStreetMap business data, syncs leads to Firestore, and prepares outreach drafts.
4. WhatsApp messages are drafts only according to README and workflow; no automatic send path is documented.
5. GitHub Actions performs repository checks; the current code-check workflow uses Node.js 22.

## CI evidence
- GitHub Actions run **#135**, workflow “M3ALEM-PRO code checks”, for commit `5f0a3a190e72c5b6f8ee53e2cd81b596250bcc89`: **completed / success**.
- This is evidence for the code-check workflow only. It does not prove browser QA, Firebase rules deployment, daily lead execution, or external agent runtime availability.
- A separate Python test workflow exists for `m3-search-intelligence`; its run result was not retrieved in this pass.

## Unknown / not established
- No root dependency manifest was found; runtime dependencies are script/workflow-specific.
- No persistent agent runtime is connected; manifest explicitly says `runtime_connected: false`.
- No production Firestore rules deployment state or current secret availability was verified.
- No authenticated live UI test or real-data migration was performed.
- No container host or always-on runtime was established.

## Next actions
1. Retrieve and review the complete CI job logs and run the Python test workflow.
2. Perform browser QA against the deployed public site and a synthetic-data test environment.
3. Resolve security and data-integrity findings before adding agent write access.
