# M3ALEM-PRO C++ Core — foundation

This is an isolated C++20 foundation. It does not replace the live website, Firebase integration, Node workflows, or Python SEO intelligence.

## Build
```sh
cmake -S . -B build
cmake --build build --config Release
ctest --test-dir build --output-on-failure
```

## Target architecture
- C++20 domain/core: validation, business rules, job orchestration.
- Adapters: Firebase/Firestore, Google APIs, WhatsApp click-to-chat, search providers. Each adapter must use documented APIs and server-side credentials.
- Existing HTML/CSS remains the presentation layer hosted by GitHub Pages.
- Existing JavaScript/Python workflows remain active until each replacement passes parity tests.
- A server/container or supported hosting runtime is required for always-on C++ services. GitHub Pages cannot execute a C++ backend.

## Security boundary
No credentials, service-account JSON, private keys, customer phone numbers, or production records belong in this source tree. Use server-side secret storage and least-privilege service identities. The browser must never receive Firebase Admin credentials. Enforce authorization in Firestore rules and again in the backend. Validate all input, use TLS, redact logs, and keep backups with tested restore procedures.

## Migration rule
Add beside existing components, test in isolation, then migrate one capability at a time. Do not delete or rewrite legacy files until a reviewed pull request proves equivalent behaviour and rollback is available.
