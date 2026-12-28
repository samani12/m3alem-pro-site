# M3ALEM-PRO — Firebase security and private lead automation

## What is configured in this repository

- Firebase Authentication uses the verified owner email in the browser.
- Firestore rules allow the verified owner account to read/write the `leads` collection and deny other client access.
- The Firestore database is the named database `ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca`.
- The daily lead workflow is designed to write lead records directly to Firestore. It does not commit prospect phone numbers or outreach drafts back to this public repository.
- Outreach messages are drafts only. There is no automatic WhatsApp sending.

## One-time GitHub Secrets setup

Open the repository on GitHub → Settings → Secrets and variables → Actions → New repository secret.

Add these two secrets:

1. `SERPAPI_KEY`: your SerpAPI key. The current finder uses Google Maps search through SerpAPI.
2. `FIREBASE_SERVICE_ACCOUNT_JSON`: the complete JSON key of a service account from the Firebase project `gen-lang-client-0583328229`.

The service account must have permission to write documents to the named Firestore database (for example, Cloud Datastore User / an appropriately scoped Firestore role). Protect this key; never commit it into the repository or paste it into public issues.

## Deploy Firestore rules

After adding the service-account secret, open GitHub → Actions → **Deploy Firestore security rules** → Run workflow. The service account needs permission to deploy Firebase rules as well as write Firestore documents. If deployment is rejected, grant the minimum required Firebase Rules/Cloud permissions and retry.

Verify the published rules in Firebase Console → Firestore Database → Rules. A file in GitHub is not active until deployment succeeds.

## Run the lead finder

Open GitHub → Actions → **M3ALEM-PRO Daily Lead Finder** → Run workflow. When both secrets exist, it searches and upserts records to Firestore. If either secret is missing, the run explains what is missing and does not publish phone numbers.

## Important current limitation

The Command Center still stores its own clients and interventions in this browser's localStorage. The Lead Center is the page that reads and writes Firestore. The Command Center currently syncs client and intervention records. Invoice PDFs, receipts, attachments and payment integrations are not implemented.

## Public repository warning

The repository is public because it hosts the free GitHub Pages website. The existing `leads.json` seed file and the legacy seed list embedded in `leads.html` are therefore readable by anyone who can view the source, even though the management page requires sign-in and is marked `noindex`. Do not add private customer records or confidential phone numbers to these files. New automated lead results are now designed to sync directly to Firestore rather than being committed back to the repository. The legacy seed data should be removed from the public site only after it has been safely migrated and checked in Firestore.
