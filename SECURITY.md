# Security Policy and Internal Controls

This document describes the security boundary of the **AccuStandard Medical ERP & Supply Chain Dashboard** portfolio demo and the repository verification rules. The demo is not a production security boundary.

## Demo API boundary

The demo has no login page, password store, or server-side session. Protected API routes check two things:

- `APP_ENV=demo` must be set. Outside demo mode, every protected route returns `503` and fails closed.
- The request must carry a valid `X-Demo-Role` header from the allowed role list: `Admin`, `Board Chairman`, `General Manager`, `Bookkeeper`, `Warehouse`, `Marketing`, or `Sales`.

The server resolves the simulated actor from that header and request context. Approval handlers do not accept a caller-supplied JSON role. Routes that serve specific operations also check the allowed roles, for example `Bookkeeper`/`Admin`/`General Manager` for vendor invoice and SOA row mutations, and `Warehouse`/`Admin`/`General Manager` for stock additions.

The header can be forged by any caller, so treat the demo as a shared, public, synthetic sandbox. Do not store real company data in it. Anyone with a valid role value can mutate the shared demo database, and the offline browser fallback is not persisted at all. The sample data resets an hour after the last change, and any role can reset it sooner with `POST /api/v1/demo/reset`. A reset limits how long unwanted text stays visible, but it does not prevent abuse. The in-app role selector is a labeled simulation and is not an authorization boundary.

## Real authentication is out of scope

Trusted authentication, session identity, user management, and production authorization remain outside this demo. Before handling real data, replace the demo header middleware with a trusted identity provider, enforce server-side role checks on every mutation, add attachment authorization and idempotency controls, and create an immutable audit trail with retention rules. CORS should stay restricted to a deliberate origin allowlist and should not share credentials.

## Secrets and deployment

The Compose stack reads the demo database password from a local file, `postgres_password.txt`, mounted at `/run/secrets/postgres_password`. The launcher stages it at `~/docker/portfolio/accustandard/secrets/postgres_password.txt` with directory mode `700` and file mode `600`. Keep the original secret when working with an existing volume.

- `.gitignore` and `.dockerignore` exclude the secret directories, local env files, release archives, and quarantined legacy material.
- Compose sets non-secret values inline and mounts the password as a file secret. No `.env` file is required.
- The app entrypoint reads `DATABASE_PASSWORD_FILE` and exports a password-bearing `DATABASE_URL` to the Go process. Restrict access to that container and its process environment. Production should inject rotated secrets from an external secret manager.
- The Go service requires `DATABASE_URL` at startup and has no fallback credential.
- The app container publishes no host ports. Only `accustandard-portfolio-app` joins the external tunnel network; PostgreSQL stays on the internal network.

See [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) for launch, probes, and tunnel setup.

## Application controls

- **Fraud controls:** A maker cannot approve their own document. Purchase orders use Accounting and General Manager stages with conditional Board approval; RFPs use General Manager with conditional Board approval; quotations end at General Manager, then require client acceptance evidence. Goods receipts lock the PO row and reject over-receipt. Class 3 supplier POs require a linked customer PO. Vendor invoices require a three-way match before verification.
- **Audit logging:** Server-backed mutations write audit entries and the audit list is served by `GET /api/v1/audit-logs`. End-to-end immutability and retention are outside the demo.
- **QBO handling:** The QBO queue is a demo stub. No live QuickBooks Online credentials or API calls exist.
- **Data:** All clients, contacts, suppliers, banks, employees, addresses, document numbers, and amounts are synthetic. Addresses name only the Philippines, without cities, provinces, streets, or ZIP codes. Do not add real personal data, client records, or production identifiers.

## Visitors, crawlers, and analytics

- The site asks search engines not to list it and asks AI tools to stay away. Both are requests, and a crawler can ignore them. The Cloudflare rule in [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md#keep-search-engines-and-ai-bots-out) blocks the crawlers that Cloudflare recognizes. Neither one is access control.
- Cloudflare adds its Web Analytics script to the pages. The site does not block it. [Cloudflare says](https://www.cloudflare.com/web-analytics/) that it does not use cookies or local storage to collect usage metrics.

## Commit integrity and remote protocol

- Publish through the GitHub CLI over HTTPS, as described in [`CONTRIBUTING.md`](CONTRIBUTING.md#publish-to-github). Do not use SSH remotes, passkeys, or a direct `git push`.
- HTTPS transport does not replace code review or acceptance evidence. A local commit does not prove the demo passed its checks.
- Review the working tree before any remote action, and verify that secrets and quarantined material remain untracked.

## Reporting a vulnerability

Report a security issue privately to `demo-ops@accustandard.delegateops.business` or contact the DelegateOps technical representative directly. Do not open a public GitHub issue for a vulnerability. We will acknowledge receipt within 24 hours and provide an estimated resolution timeline.
