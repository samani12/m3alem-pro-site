# Firebase MCP + Agent setup for M3ALEM-PRO

This repository contains a project-scoped Codex MCP configuration at `.codex/config.toml`.

## What is configured

- MCP server: official Firebase MCP server from `firebase-tools`.
- Enabled feature groups: Firebase Authentication and Cloud Firestore.
- Project context: this repository contains `firebase.json` and `.firebaserc`.
- The MCP server runs locally in the Codex environment. GitHub Pages does not run MCP servers.

## Recommended installation in Codex

The official Firebase plugin is recommended because it installs both Firebase MCP and Firebase agent skills.

1. Open the M3ALEM-PRO repository in the Codex app.
2. Open Plugins / plugin marketplace.
3. Add the Firebase marketplace: `firebase/agent-skills`.
4. Install the `Firebase` plugin from that marketplace.
5. Fully restart Codex and start a new task in this repository.
6. Ask Codex: `Use Firebase MCP to sign me in, list my Firebase projects, and confirm the configured project. Do not read, modify, or delete any Firestore documents yet.`

If the Codex app supports project MCP configuration but you do not install the plugin, the existing `.codex/config.toml` starts the official server with Auth and Firestore feature groups.

## Authentication

Firebase MCP uses the Firebase CLI credentials in the environment where Codex runs. Sign in through the Firebase MCP login flow or Firebase CLI when prompted. Select the existing project only:

- Firebase project ID: `gen-lang-client-0583328229`
- Firestore database ID: `ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca`

Never create a replacement project unless the owner explicitly requests it.

## First safe verification task

After installation and sign-in, ask Codex to:

1. Report the connected Firebase project ID.
2. Inspect the current Firestore rules and explain the owner-only access policy.
3. Confirm which Firestore databases are visible.
4. Do not list customer/lead documents or expose contact details.
5. Do not write, update, delete, deploy rules, or change authentication users.

## Safety rules for all agents

- Never commit service-account JSON, private keys, access tokens, or customer contact exports.
- Never publish lead/client/job records in this public GitHub repository or GitHub Pages.
- Never deploy Firestore rules or alter production records without explicit owner approval.
- Keep outreach as drafts; never send WhatsApp/email automatically.
- Before a migration or deletion, create and verify a private backup and get owner approval.
- Treat MCP access as privileged: review every proposed write/deploy operation.

## Important limitation

A configuration file in GitHub does not install or start a local MCP process by itself. Codex must open this repository, load the project configuration or Firebase plugin, and authenticate. A phone-only GitHub edit cannot complete the local Codex authentication step.

## Official Firebase documentation

- Codex + Firebase: https://firebase.google.com/docs/ai-assistance/build-with-ai
- Firebase MCP server: https://firebase.google.com/docs/ai-assistance/mcp-server
- Firebase agent skills marketplace: https://github.com/firebase/agent-skills
