# MP-003 — QA baseline
Status: **partially verified**.

## Verified checks
- GitHub Actions code-check run #135 on commit `5f0a3a190e72c5b6f8ee53e2cd81b596250bcc89`: completed successfully.
- The workflow checks JavaScript syntax for lead scripts and repository validator, then runs `scripts/validate_repo.mjs`.
- Validator checks required scripts, rejects a root `leads.json`, checks the configured named Firestore rules file and required collection match blocks, and syntax-checks inline scripts in `leads.html` and `command-center/index.html`.
- A Python unittest workflow exists for `m3-search-intelligence`; test execution result not yet confirmed.
- A scheduled/manual website quality workflow runs linkinator and Lighthouse across selected public service pages; no report artifact was inspected in this pass.

## Critical user journeys to test
1. Public home → service page → phone/WhatsApp CTA.
2. Owner login → verified email enforcement → logout.
3. Command Center create/edit/delete client with synthetic data.
4. Command Center create/update intervention and financial totals.
5. Command Center cloud sync, offline behavior, restore and export.
6. Lead Center sign-in → create/update lead → deduplication → export.
7. Daily lead workflow → Firestore upsert → draft generation (no sending).
8. Firebase rules deployment in a disposable project/emulator, not production.

## Test matrix
| Area | Current evidence | Result |
|---|---|---|
| JS syntax and repository validator | Actions run #135 success | PASS for this workflow run |
| Public page link check | Workflow definition exists; no run artifact inspected | NOT VERIFIED |
| Lighthouse | Workflow definition exists; no run artifact inspected | NOT VERIFIED |
| Python SEO/search-intelligence tests | Test files and workflow exist; no run result inspected | NOT VERIFIED |
| Firebase Auth live login | Source reviewed only | NOT RUN |
| Firestore rules emulator tests | No rules test suite found in inspected paths | MISSING |
| Firestore production sync | Source reviewed only | NOT RUN |
| Mobile layout / accessibility | Source reviewed only | NOT RUN |
| Meta/WhatsApp integration | No runtime integration established by inspected repo files | NOT VERIFIED |

## Reproducible commands (when repository is checked out)
```bash
node --check scripts/fetch_leads.mjs
node --check scripts/prepare_outreach.mjs
node --check scripts/sync_leads_firestore.mjs
node --check scripts/validate_repo.mjs
node scripts/validate_repo.mjs
cd m3-search-intelligence
python -m compileall -q .
python -m unittest discover -s tests -v
```

## Gate
Do not label the product production-ready based on the single passing code-check run. Require the complete matrix above, especially Firebase rules tests and synthetic-data end-to-end tests.
