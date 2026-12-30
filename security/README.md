# M3ALEM-PRO Cyber Defense Army

## Phase 1 — isolated, read-only baseline

This branch contains a defensive static audit only. It does not exploit systems, probe third-party hosts, send messages, modify Firebase, deploy the site, merge branches, or change Git history.

### Modules
- Sentinel: enumerates tracked repository files.
- Secret Hunter: detects high-confidence credential patterns and sensitive tracked filenames; values are never printed.
- Workflow Guard: flags privileged workflow patterns for manual review.
- Firebase Guardian: checks for a Firestore catch-all deny and an obvious public allow-all rule.
- Incident Analyst: sorts findings by severity and writes a local JSON report.
- Commander: aggregates the baseline in GitHub Actions and stores a short-lived report artifact.

### Run locally
```bash
node --test tests/cyber_defense_audit.test.mjs
node scripts/cyber_defense_audit.mjs
```

### Safety boundaries
- No network requests or active scanning.
- No secret values in console output or report.
- No automatic remediation or file deletion.
- No Firestore reads or writes.
- Workflow permissions are read-only and checkout credentials are not persisted.
- Workflow runs only on security/** pushes or manual dispatch.

### Known limitations
This is a first-pass static detector, not a penetration test, secret-history scanner, dependency vulnerability database, or proof that production is secure. A clean result does not guarantee absence of vulnerabilities. Review every finding before taking action.
