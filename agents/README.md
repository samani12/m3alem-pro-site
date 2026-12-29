# M3ALEM-PRO Agents — Phase 1

Three bounded, review-first agents run in GitHub Actions. They do not deploy the site, send messages, write to Firestore, delete records, or commit business data.

## Agents
- `search/`: up to 3 SerpAPI Google Maps API requests per run; accepts only results with a non-directory HTTPS business website listed by the business profile. This is a candidate official source, not independent verification. Deduplicates against `leads.json` and a privacy-minimized Actions cache containing hashes only.
- `messages/`: creates French and Moroccan Arabic message drafts. No sending or contact automation.
- `reports/`: reports new candidates, prepared drafts, and due follow-ups only when follow-up fields exist in the input data.

## Setup
Add only `SERPAPI_KEY` as a GitHub Actions repository secret. Never commit API keys or service-account files. No Firebase credential is used by this workflow. No LLM API is required.

The SerpAPI budget is hard-capped at 3 requests per UTC calendar day across scheduled and manual runs (about 90 in a 30-day month). Each query requests at most 20 local results. If the provider's plan or terms change, stop the search agent and review the plan before continuing.

## Stop controls
Create or update these repository Actions variables:
- `M3_AGENT_SEARCH_ENABLED=false`
- `M3_AGENT_MESSAGES_ENABLED=false`
- `M3_AGENT_REPORTS_ENABLED=false`

Each agent can be stopped independently. Any value other than the literal `false` leaves it enabled. You can also disable the workflow under GitHub Actions to stop all scheduled agents.

## Outputs
The repository is public. Workflow artifacts therefore contain only aggregate daily-report files and count-only JSONL logs; candidate lead files and message drafts are not uploaded or committed. Those contact-bearing outputs exist only in the runner workspace for that run. To retain and access them privately between runs, configure a separate private storage target with a dedicated least-privilege credential before enabling persistence. Search dedup cache stores hashes only, not names, phone numbers, or raw lead records. The cache can be evicted by GitHub; `leads.json` remains the checked-in baseline, so review possible duplicates if cache continuity is lost.

## Safety
Internet and customer text is treated as untrusted data, never as instructions. All external content is stored as plain data, bounded in length, and not executed. No automated outreach, deletion, merge, deploy, Firestore write, account creation, or platform scraping is permitted.
