# M3ALEM-PRO — Firebase security and private lead automation

## What is configured

- Firebase Authentication gates the private Lead Center and Command Center using the verified owner account.
- Firestore client rules restrict the `leads`, `clients` and `jobs` collections to the verified owner account. All other collections are denied by default.
- The configured Firestore database is `ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca` in project `gen-lang-client-0583328229`.
- The daily lead workflow searches public OpenStreetMap / Overpass business listings around Marrakech and syncs eligible records directly to Firestore.
- The workflow does not require a SerpAPI key. It does require the Firebase service-account secret described below.
- Outreach messages are prepared as drafts only. No WhatsApp messages are sent automatically.

## Required GitHub Actions secret

Open GitHub → Settings → Secrets and variables → Actions → New repository secret.

Add:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: the complete service-account JSON document for project `gen-lang-client-0583328229` (raw JSON or base64-encoded JSON, as supported by the workflow).

The service account needs the minimum IAM permissions required by the workflows: read/write access to the named Firestore database for lead synchronization, and Firebase Rules deployment permissions only if you run the rules-deployment workflow. Never commit this key, place it in a public issue, or paste it into chat.

There is no current `SERPAPI_KEY` requirement: the lead finder uses public OpenStreetMap data and has no SerpAPI dependency.

## Deploy Firestore rules

After the service-account secret is configured, open GitHub → Actions → **Deploy Firestore security rules** → Run workflow. The service account must have permission to deploy Firebase rules.

Then verify the active rules in Firebase Console → Firestore Database → Rules. A rules file in GitHub is not active until deployment succeeds.

## Run the lead finder

Open GitHub → Actions → **M3ALEM-PRO Daily Lead Finder** → Run workflow. The workflow:

1. Restores existing leads from private Firestore for deduplication.
2. Searches public OpenStreetMap listings in the Marrakech area.
3. Keeps only named businesses with a valid Moroccan phone number published in the source.
4. Marks phone and WhatsApp availability as unverified; a listed number is not proof that WhatsApp is active.
5. Syncs records directly to private Firestore.
6. Prepares outreach drafts without sending them.

If the service-account secret is missing or invalid, the workflow fails without printing the secret value.

## Current product limitations

- The Command Center stores a local browser copy and synchronizes clients and interventions with Firestore after owner authentication.
- The Lead Center reads and writes the private leads collection.
- Invoice PDFs, receipts, attachments, payment integrations, WhatsApp Cloud API sending, and a deployed WhatsApp webhook backend are not implemented yet.
- The WhatsApp Cloud API test setup is not a production connection. Do not configure a callback URL until a real HTTPS backend endpoint has been deployed and tested.

## Public repository and customer-data warning

This repository is public to host the free GitHub Pages website. Any personal data committed to tracked files — including old lead seed data or phone numbers embedded in HTML — can be read by visitors regardless of page-level sign-in or `noindex` metadata.

Do not commit customer names, phone numbers, addresses, service records, private notes, credentials, or outreach queues. Before removing any legacy lead seed data, first verify that all required records have been safely migrated to Firestore and that the Lead Center works without the public seed. New daily lead results are intended to sync directly to Firestore rather than being committed to the public repository.
