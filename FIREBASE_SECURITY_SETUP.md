# M3ALEM-PRO — Firebase Firestore security

## Important
The Lead Center uses Firebase Authentication and the named Firestore database below. Adding this file to GitHub does **not** activate the rules in Firebase. Deploy them before storing real customer data.

- Firebase project: `gen-lang-client-0583328229`
- Firestore database: `ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca`
- Allowed collection: `leads`
- Allowed user: the owner account, only after email verification.

## Deploy rules once
1. Install Firebase CLI on a trusted computer: `npm install -g firebase-tools`.
2. In the repository folder, sign in: `firebase login`.
3. Confirm the selected project: `firebase projects:list`.
4. Deploy only Firestore rules: `firebase deploy --only firestore:rules`.
5. In Firebase Console, open Firestore Database → Rules and verify the published rules match `firestore.rules`.
6. Test while signed out (read/write must be denied), then test while signed in with the verified owner email.

## Data and privacy
- Do not put customer records, passwords, private API keys, or access tokens in this public GitHub repository.
- Firebase web configuration values in a browser app are identifiers, not a substitute for Firestore Security Rules.
- The Command Center currently stores clients and interventions in this browser's localStorage. It is not cloud-synced and is not protected by Firestore rules.
- Export a JSON backup before clearing browser data or changing devices.
