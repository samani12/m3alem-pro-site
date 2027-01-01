# MP-004 — Defect and risk register
Status: **source-level findings only**; no browser session or local execution was performed.

| ID | Finding | Evidence / reproduction path | Priority | State |
|---|---|---|---|---|
| D-01 | Owner/client/intervention records are duplicated in localStorage | Open `command-center/index.html`; inspect `KEY='m3alempro_command_center_v1'` and save flow | P1 | Confirmed in source; impact depends on device sharing |
| D-02 | Firestore documents have no visible field-level validation | Inspect `firestore.rules`; rules allow all operations for owner on `leads`, `clients`, `jobs` | P1 | Confirmed in source |
| D-03 | Concurrent/offline edits have no explicit conflict or tombstone model | Inspect `mergeRecords`, `loadCloud`, `syncAll` in Command Center | P1 | Confirmed in source |
| D-04 | Legacy seed prospects may be exposed in public HTML | `FIREBASE_SECURITY_SETUP.md` warns seed list is embedded in `leads.html` | P1 | Requires exact current content review and migration evidence |
| D-05 | Automated QA does not currently prove private user journeys | Existing checks are syntax/config validation and static site audit | P1 | Confirmed from inspected workflow definitions |
| D-06 | No live agent runtime is wired into the repository | `agent-manifest.json` sets `runtime_connected:false` | P1 | Confirmed |
| D-07 | Some site audit workflow URL list may omit pages present in sitemap | Workflow checks a fixed subset of seven service URLs | P2 | Compare with current sitemap before changing |
| D-08 | No root dependency manifest | `package.json` lookup returned 404; scripts install selected packages ad hoc | P2 | Confirmed at root path |
| D-09 | Command Center clear-all and per-record delete actions are irreversible from UI without an undo flow | Inspect `clearAll()` and `del()` | P2 | Confirmed in source; destructive actions currently require browser confirm |

## Recommended repair order
1. Add Firestore Emulator rules tests and schema validation; do not deploy rules yet.
2. Specify a safe sync strategy (version fields, server timestamps, tombstones, conflict UI); write tests before implementation.
3. Review and safely remove any legacy public prospect PII only after verifying private Firestore migration and backup.
4. Add automated browser smoke tests with synthetic accounts/data and no production writes.
5. Add explicit confirmation/backup/undo safeguards around bulk deletion.
6. Add runtime only after host, auth, isolation and secrets plan are approved.

## Not claimed
No user-facing broken link, runtime console error, layout defect, or production data loss was observed. Those require live browser/testing evidence.
