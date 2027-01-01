# AccuStandard Medical ERP & Supply Chain Dashboard

A portfolio demo of a control-first medical supply chain and finance workspace for AccuStandard Medical & Diagnostic Supply Corp., built with DelegateOps Business Support Services.

- **Live demo:** [https://accustandard.delegateops.business](https://accustandard.delegateops.business)
- **Stack:** Next.js 16 static export (React 19, Tailwind CSS v4, Radix UI), unified Go HTTP/API server (`chi/v5`, GORM), PostgreSQL 18 on Alpine Linux, and Docker Compose on macOS OrbStack behind Cloudflare Tunnel.

Every person, client hospital, supplier, bank, address, document number, and amount in this repository is synthetic and scoped to the Philippines. You can reset or recreate the database at any time.

> **Demo boundary:** This is a portfolio demo, not a production ERP. There is no login screen or server-side session. Protected API routes accept a valid `X-Demo-Role` header only while `APP_ENV=demo`, and the on-screen role selector simulates permissions. Read [`SECURITY.md`](SECURITY.md) for the security boundary and [`IMPLEMENTATION_STATUS.md`](IMPLEMENTATION_STATUS.md) for verified test evidence.

## Quickstart (OrbStack on macOS)

OrbStack registers itself as the default Docker context on macOS, so standard `docker` and `docker compose` commands work directly without `--context` flags. The stack runs two containers with no Nginx, Caddy, or separate web server container.

### Access URLs at a glance

| Where you are opening it | URL to use | Notes |
| :--- | :--- | :--- |
| Public internet (Cloudflare) | `https://accustandard.delegateops.business` | Routed through the existing Cloudflare Tunnel |
| Local Mac browser (OrbStack) | `https://accustandard-portfolio-app.orb.local` or `https://app.accustandard-portfolio.orb.local` | Automatic OrbStack local HTTPS (`dev.orbstack.http-port=8080`); no host ports required |
| Cloudflare Zero Trust Tunnel config | `http://accustandard-portfolio-app:8080` | Docker-internal hostname on `cloudflared-network`; does not resolve in a Mac browser and port `80` is not open |

### Step-by-step manual launch

1. **Create the shared tunnel network (once per machine):**
   ```bash
   docker network inspect cloudflared-network >/dev/null 2>&1 || docker network create cloudflared-network
   ```
2. **Create the PostgreSQL password secret file (once per machine):**
   ```bash
   mkdir -p deploy/demo/secrets
   chmod 700 deploy/demo/secrets
   openssl rand -hex 32 | tr -d '\n' > deploy/demo/secrets/postgres_password.txt
   chmod 600 deploy/demo/secrets/postgres_password.txt
   ```
3. **Build the local app image from the repository root** (`accustandard-portfolio-app:latest` is built locally and is not published on Docker Hub):
   ```bash
   docker build --pull --provenance=false -t accustandard-portfolio-app:latest -f deploy/demo/Dockerfile .
   ```
4. **Start the two-container stack from `deploy/demo/`:**
   ```bash
   cd deploy/demo
   docker compose pull && docker compose up -d --force-recreate
   ```
   `deploy/demo/compose.yaml` sets `pull_policy: never` on `app`, so `docker compose pull` skips the local app image and pulls only `docker.io/library/postgres:18-alpine`.
5. **Verify health and readiness:**
   ```bash
   docker compose ps
   docker exec accustandard-portfolio_app wget -q -O - http://127.0.0.1:8080/healthz
   docker exec accustandard-portfolio_app wget -q -O - http://127.0.0.1:8080/api/v1/readiness
   ```

Prefer a single command? Run `scripts/launch-orbstack-demo.sh` from the repository root to check OrbStack, create the network and secret if missing, build the image, stage the Compose file under `~/docker/portfolio/accustandard/`, start both containers, and probe `/healthz` and `/api/v1/readiness`.

See [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) for Cloudflare Tunnel setup, rebuilding after code changes, resetting demo data, and troubleshooting common Docker and 502 errors.

## Why this project exists

Medical supply teams handle high-value diagnostics, regulated reagents, and short expiry windows. Generic inventory tools rarely enforce internal controls. This workspace embeds COSO-style maker-checker rules into daily operations:

- A maker cannot approve their own quotation, purchase order, or payment request.
- Purchase orders route through Purchasing and Accounting, then General Manager, with conditional Board Chairman approval based on `BOARD_PO_THRESHOLD`. Non-PO payment requests (RFP) follow maker to General Manager, with conditional Board Chairman approval based on `BOARD_RFP_THRESHOLD`.
- Sales quotations finish internal approval at General Manager, then require separate client acceptance evidence (signer name, signed attachment reference, and optional client PO) before fulfillment.
- Goods receipts lock the purchase order row in PostgreSQL and reject non-positive or over-PO quantities.
- Vendor invoices require a three-way match against the purchase order and received quantities within a one-cent tolerance before marking `VERIFIED_3WAY`.
- Server-backed mutations record audit entries, and validated entries move to a QuickBooks Online (QBO) export queue stub for manual sync review.

## Architecture and Alpine image stack

The browser loads a static Next.js 16.3 App Router export (`output: 'export'`, `trailingSlash: true`, unoptimized images) from the same Go binary that handles `/api/v1/*`. Every build and runtime stage uses official Alpine Linux images:

| Layer | Image | Role |
| :--- | :--- | :--- |
| Frontend build | `docker.io/library/node:lts-alpine` | Builds Next.js 16 static export (`next build --webpack`) with React 19, Tailwind CSS v4, Radix UI, and local Archivo variable font |
| Backend build | `docker.io/library/golang:alpine` | Compiles a static Go binary (`CGO_ENABLED=0`) using `chi/v5`, GORM, and stdlib `http.FileServerFS` |
| App runtime | `docker.io/library/alpine:latest` | Runs `/app/accustandard-app` as non-root user `app` on internal port `8080` (`accustandard-portfolio_app`) |
| Database | `docker.io/library/postgres:18-alpine` | Stores runtime tables on named volume `postgres_data` mounted at `/var/lib/postgresql` (`accustandard-portfolio_db`) |

Networking stays isolated: `db` attaches only to the internal `accustandard-internal` network, while `app` joins `accustandard-internal` and the external `cloudflared-network` with alias `accustandard-portfolio-app`. No service publishes host ports, and no `.env` file is needed.

At startup, the Go server runs schema and column reconciliation scripts, applies GORM `AutoMigrate`, and loads idempotent seed data (`backend/migrations/README.md`). See [`ARCHITECTURE.md`](ARCHITECTURE.md) for data flow and internal control rules.

## API surface

All routes below are mounted under `/api/v1` unless noted. `/healthz`, `/api/v1/health`, and `/api/v1/readiness` are public. All other routes require `APP_ENV=demo` and a valid `X-Demo-Role` header.

| Area | Endpoints |
| :--- | :--- |
| Service | `GET /healthz` (root), `GET /api/v1/health`, `GET /api/v1/readiness` |
| Inventory | `GET /inventory`, `POST /inventory/receive`, `POST /inventory/stock`, `GET /replenishment` |
| RFQs | `GET /rfqs`, `POST /rfqs` |
| Approvals | `GET /approvals`, `POST /approvals/{id}/approve`, `POST /approvals/{id}/reject` |
| Quotations | `GET /quotations`, `POST /quotations`, `POST /quotations/{id}/accept` |
| ROI | `GET /roi`, `POST /roi`, `POST /roi/calculate` |
| Vendor invoices | `GET /vendor-invoices`, `POST /vendor-invoices`, `POST /vendor-invoices/{id}/match` |
| Statements of account | `GET /soa`, `POST /soa/allocate-collection`, `POST /soa/rows`, `PUT /soa/rows/{id}`, `DELETE /soa/rows/{id}` |
| Purchase orders | `GET /purchase-orders`, `POST /purchase-orders` |
| RFPs | `GET /rfps`, `POST /rfps`, `POST /rfps/{id}/release` |
| QBO queue | `GET /qbo-queue`, `POST /qbo-queue/{id}/sync` |
| Audit and demo | `GET /audit-logs`, `POST /demo/reset` |

Operation-level role checks run on the server: `POST /api/v1/demo/reset` accepts only `Admin`; vendor invoice and SOA row mutations accept `Bookkeeper`, `Admin`, and `General Manager`; stock entry accepts `Warehouse`, `Admin`, and `General Manager`. When the API is unreachable, the browser falls back to local preview data and labels those changes as not persisted.

## Modules and demo roles

Seven simulated roles filter navigation, actions, approval queues, and badges:

| Role | Allowed modules | Operational scope |
| :--- | :--- | :--- |
| Admin | All seven modules | Full access, demo reset, and user access settings |
| Board Chairman | All seven modules | Conditional Board approval stage and user access settings |
| General Manager | All seven modules | Reviewer and General Manager approval stages |
| Bookkeeper | Overview, SOA, Purchasing, RFP | Vendor invoices, three-way match, SOA rows, and collections |
| Warehouse | Overview, Inventory, Purchasing | Goods receiving, stock entry, and barcode scanner tools |
| Marketing | Overview, Sales | Reviewer stage, RFQs, quotations, and ROI calculations |
| Sales | Overview, Sales, Inventory | RFQs and quotations; no approval rights |

## Design system and synthetic dataset

The interface uses the "Company letterhead" system documented in [`DESIGN.md`](DESIGN.md): white canvas, the vector AccuStandard logo, a blue-and-red double rule below the sticky header, navy table heads, 3px corners on controls, 0px corners on table frames, 36px minimum targets with a mouse and 44px on touch devices, and explicit workflow words rather than color alone. Archivo (variable `wght` and `wdth`) is vendored locally under `src/app/fonts/` via `next/font/local` so builds and browser sessions make zero external font requests.

The fictional records live in `src/lib/demoData.ts`. `npm run seed:sql` writes `backend/migrations/002_seed_data.sql` and `006_inc02_seed_data.sql` from them, and `npm run seed:check` reports any difference (the set covers fictional healthcare accounts, suppliers, banks, and employees; addresses name only the Philippines with no cities, provinces, streets, or ZIP codes).

## Local development checks

Run lint, typechecking, static export, Go checks, and the deployment contract check from the repository root:

```bash
npm run lint && npx tsc --noEmit && npm run build
cd backend && go vet ./... && go test ./...
bash scripts/check-demo-deployment-contract.sh
```

`npm run build` runs `next build --webpack` as the verified static export path.

## Documentation

| Guide | What it covers |
| :--- | :--- |
| [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) | Step-by-step OrbStack setup, Cloudflare Tunnel routing, probes, resets, and troubleshooting |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Frontend shell, Go server behavior, COSO control rules, and database startup order |
| [`IMPLEMENTATION_STATUS.md`](IMPLEMENTATION_STATUS.md) | Current architecture summary and verified live HTTPS and OrbStack test results |
| [`SECURITY.md`](SECURITY.md) | Demo role-header boundary, secrets handling, and vulnerability reporting |
| [`DESIGN.md`](DESIGN.md) | Color palette, local typography, layout rules, and component specs |
| [`UI_UX_ACCESSIBILITY_GUIDE.md`](UI_UX_ACCESSIBILITY_GUIDE.md) | Interaction, modal, notification, print, and WCAG 2.2 checklist |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Code, documentation, validation, and commit standards |
| [`GITHUB_HTTPS_WORKFLOW.md`](GITHUB_HTTPS_WORKFLOW.md) | HTTPS-only GitHub CLI synchronization protocol |
| [`PROJECT_UPDATE_STANDARD.md`](PROJECT_UPDATE_STANDARD.md) | End-to-end change, verification, and handoff checklist |
| [`STYLE_GUIDE.md`](STYLE_GUIDE.md) | Writing voice, terminology, and proofreading rules |
| [`backend/migrations/README.md`](backend/migrations/README.md) | SQL startup sequence, seed rules, and demo reset contract |

## License and attribution

Copyright © 2026 AccuStandard Medical & Diagnostic Supply Corp. and DelegateOps Business Support Services. All rights reserved. This repository is a portfolio demonstration built with synthetic data.
