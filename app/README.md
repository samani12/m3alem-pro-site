# M3ALEM-PRO App — PWA foundation

This folder contains a separate installable Progressive Web App shell. It does not replace the public website or the existing Command Center.

## Included
- `index.html`: mobile-first app launcher and module navigation.
- `manifest.webmanifest`: install metadata.
- `sw.js`: conservative offline caching for the app shell only.
- `icon.svg`: app icon.

## Deploy
The app is served at `/app/` when the repository is published with GitHub Pages. HTTPS is required for service workers and installability.

## Safety boundaries
- Existing website pages are not modified by this PWA foundation.
- The app does not copy customer records, Firebase credentials, or secrets into its cache.
- Existing private modules retain their current authentication and Firestore access controls.
- The dashboard and Lead Center links open their existing pages; this phase does not claim native Android packaging or full offline CRM functionality.

## Next phase
Validate the live GitHub Pages path, test installability on Android Chrome, then progressively integrate app navigation, authenticated data views, notifications, and agent workflows without weakening existing security rules.