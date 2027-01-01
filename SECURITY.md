# Security Policy

## Reporting a vulnerability

Please report suspected security vulnerabilities privately through GitHub's **Report a vulnerability** feature in this repository's Security tab, if enabled. Do not publish exploit details, credentials, personal information, or customer data in public issues.

Include:
- A concise description of the issue and its potential impact.
- Reproduction steps that do not expose real customer data.
- A suggested mitigation, if known.

## Supported versions

Security fixes are prioritized for the current default branch and actively maintained deployments.

## Security controls and deployment notes

- Never commit passwords, access tokens, service-account files, private keys, or other credentials.
- Store deployment secrets in GitHub Actions secrets or the relevant hosting provider's secret manager.
- Review Firestore rules whenever collections or client permissions change. Client-side Firebase configuration values, including a Firebase Web API key, are not substitutes for database authorization; access must be enforced by security rules and, where appropriate, API restrictions and App Check.
- Keep default-deny rules for data that is not explicitly intended to be public.
- Review GitHub Actions permissions and grant workflows only the minimum permissions they need.
- Review third-party actions and dependencies before upgrading them.
- Do not put customer names, phone numbers, addresses, service records, or other personal data into public repository files or logs.

## Disclosure

Please allow the maintainers reasonable time to investigate and address a reported issue before making technical details public.
