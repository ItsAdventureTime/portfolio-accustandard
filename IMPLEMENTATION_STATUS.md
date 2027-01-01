# AccuStandard Implementation Status

**Last reviewed:** 2027-01-02
**Status:** Production demo is live at `https://accustandard.delegateops.business` on macOS OrbStack (`accustandard-portfolio`) through Cloudflare Tunnel. Local branch `redesign/letterhead` holds the company letterhead redesign of every screen, dialog, and printed document (Increments 06 and 07). It is not pushed or deployed.

## Current architecture

- **Public hosting:** `https://accustandard.delegateops.business` through the existing macOS Cloudflare Tunnel (`http://accustandard-portfolio-app:8080` on `cloudflared-network`).
- **Local OrbStack HTTPS:** `https://accustandard-portfolio-app.orb.local` and `https://app.accustandard-portfolio.orb.local` via `dev.orbstack.http-port=8080` and `dev.orbstack.domains`, with zero published host ports.
- **Containers (`name: accustandard-portfolio`):**
  - `accustandard-portfolio_db`: `docker.io/library/postgres:18-alpine`, named volume `postgres_data` at `/var/lib/postgresql`, isolated on internal `accustandard-internal`.
  - `accustandard-portfolio_app`: locally built `accustandard-portfolio-app:latest` (`pull_policy: never`), unified Go server on internal port `8080`, joined to `accustandard-internal` and external `cloudflared-network` with alias `accustandard-portfolio-app`. No Nginx, Caddy, or extra web server container exists.
- **Alpine image policy:** `deploy/demo/Dockerfile` uses `docker.io/library/node:lts-alpine` for the frontend build, `docker.io/library/golang:alpine` for the static Go binary, and `docker.io/library/alpine:latest` for runtime. PostgreSQL runs on `docker.io/library/postgres:18-alpine`.
- **Secret handling:** `./secrets/postgres_password.txt` (mode `700` directory, `600` file) mounts at `/run/secrets/postgres_password`. Non-secret configuration lives inline in `deploy/demo/compose.yaml` with no `.env` file.
- **Unified Go server:** `chi/v5` router, GORM against PostgreSQL 18, `http.FileServerFS(os.DirFS(staticDir))` for the Next.js export, explicit HTTP timeouts, baseline security headers, graceful shutdown, `/healthz`, JSON 404 for unknown `/api/*` paths, `no-store` API responses, immutable `/_next/static/*` caching, and `no-cache` HTML.
- **Database startup order:** PostgreSQL healthcheck, `003_cleanup_legacy_schema.sql`, `004_reconcile_runtime_columns.sql`, `005_inc02_schema.sql`, GORM `AutoMigrate`, then idempotent `002_seed_data.sql` and `006_inc02_seed_data.sql`.
- **Frontend:** Next.js 16.3.0 static export (`next build --webpack`), React 19.2, Tailwind CSS v4 CSS-first tokens, Radix UI primitives, and local Archivo variable font (`wght`, `wdth`, including `₱`) loaded through `next/font/local`.

## Implemented API surface

All routes live under `/api/v1`. `/healthz`, `/api/v1/health`, and `/api/v1/readiness` are public; all other routes require `APP_ENV=demo` and a valid `X-Demo-Role`.

- Inventory: `GET /inventory`, `POST /inventory/receive`, `POST /inventory/stock`, `GET /replenishment`.
- RFQs: `GET /rfqs`, `POST /rfqs`.
- Approvals: `GET /approvals`, `POST /approvals/{id}/approve`, `POST /approvals/{id}/reject`.
- Quotations: `GET /quotations`, `POST /quotations`, `POST /quotations/{id}/submit`, `POST /quotations/{id}/accept`.
- ROI: `GET /roi`, `POST /roi`, `POST /roi/calculate`.
- Vendor invoices: `GET /vendor-invoices`, `POST /vendor-invoices`, `POST /vendor-invoices/{id}/match`.
- SOA: `GET /soa`, `POST /soa/allocate-collection`, `POST /soa/rows`, `PUT /soa/rows/{id}`, `DELETE /soa/rows/{id}`.
- Purchase orders: `GET /purchase-orders`, `POST /purchase-orders`.
- RFPs: `GET /rfps`, `POST /rfps`, `POST /rfps/{id}/release`.
- QBO queue: `GET /qbo-queue`, `POST /qbo-queue/{id}/sync`.
- Audit and demo: `GET /audit-logs`, `POST /demo/reset`.

Receiving and collection allocation run inside database transactions with row locks and state checks. Quotation creation and acceptance, ROI calculation, vendor invoice creation and three-way match, stock entry, SOA row mutations, and Admin-only demo reset persist to PostgreSQL. Approval handlers read the simulated actor from `X-Demo-Role` request context and reject self-approval. When the API is offline, the browser shows the same fictional records and says that changes stay in the browser until reload.

## Control rules

- Sales quotation approval ends at General Manager. No Board task is valid for a quotation.
- Purchase order approval routes Purchasing and Accounting, General Manager, then conditional Board Chairman approval based on `BOARD_PO_THRESHOLD`.
- RFP approval routes maker, General Manager, then conditional Board Chairman approval based on `BOARD_RFP_THRESHOLD`.
- Goods receipts reject non-positive and over-PO quantities atomically.
- A fully received PO stays `AWAITING_VENDOR_INVOICE` until a vendor invoice is matched.
- Vendor invoice matching checks PO and received quantities within a one-cent tolerance before `VERIFIED_3WAY`.
- Class 3 supplier POs require a linked customer PO. Open-PO shortage requests may order only the uncovered quantity with a shortage exception reason.
- Quotation client acceptance requires a signer and signed attachment name and cannot repeat once accepted.
- RFP release requires completed approval, locks the row, is idempotent, and records an audit entry.

## Visual system

The "Company letterhead" system is documented in [`DESIGN.md`](DESIGN.md). The palette uses white canvas, tinted rail (`#f3f5fb`), brand blue (`#2f4199`), brand navy (`#1b2a6b`), brand red (`#e51d24`, logo and lower header rule only), and semantic waiting, done, and problem pairs. Workflow status is always written in plain words through `src/lib/workflow.ts`. Archivo is vendored in `src/app/fonts/Archivo-Variable.woff2` under SIL OFL 1.1 with a provenance record, and the app makes zero requests to Google Fonts. Controls use 3px corners (0px on table frames) and minimum target heights of 36px with a mouse and 44px on touch devices.

The first independent review of Increment 06 ran on 2027-01-02 against the Go API and PostgreSQL 18 and failed with two blockers, three major, and two minor findings. The fixes are on `redesign/letterhead`. A second review of the blockers and major findings passed on 2027-01-02 against the Go API and a fresh PostgreSQL 18 database.

## Demo and production boundary

- The API accepts a forgeable `X-Demo-Role` header only while `APP_ENV=demo`; outside demo mode protected routes fail closed with `503`.
- There is no login, session store, or production authorization. The on-screen role selector is a simulation.
- The QBO queue is a demo stub with no live QuickBooks Online integration.
- The dataset is synthetic and scoped to the Philippines. Addresses omit cities, provinces, streets, and ZIP codes.
- Attachment authorization, idempotency keys, immutable audit retention, and a production migration chain remain outside this demo.

## Validation record

### 2027-01-02 Increment 07, redesign of every screen (`redesign/letterhead`)

- `npx tsc --noEmit`, `npx eslint src scripts`, `npm run build:demo`, and `npm run seed:check`: passed.
- `gofmt -l`, `go vet ./...`, and `go test ./...`: passed. The migration integration test ran for the first time against PostgreSQL 18 and passed.
- Live check with the Go server and a fresh PostgreSQL 18 database: approve, reject, ROI, new quotation through approval to client acceptance, vendor invoice, three-way match, receiving, check allocation, payment request and release, stock entry, purchase order, QuickBooks mark, and demo reset all saved without an error response.
- Browser check at 320, 375, 768, 1024, 1280, and 1440px on all eight screens: no sideways scroll.
- Independent review: two approval dead ends and thirteen smaller findings. All are fixed except the Board limits without a server setting, which need the owner's decision. The fixed server rules and dialogs were checked again against the live API and PostgreSQL 18.
- Motion recorded for dialogs and the menu, normal and reduced: reviewed without open findings. The record reveal, messages, and the phone sheet were checked in code only.
- `npm audit --omit=dev` reports advisories for Next.js 16.3.0 and three indirect packages. The deployed app is a static export without a Next.js server, and the packages were not upgraded.
- Not run: Safari and Firefox, physical touch devices, camera scanning, paper print, the OrbStack image rebuild, and deployment.

### 2027-01-02 Increment 06 review fixes (`redesign/letterhead`)

- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `cd backend && go vet ./... && go test ./...`: passed. A new test covers a General Manager stage that is pending together with the Board stage.
- Browser check of the static build in offline mode: no sideways scroll on Dashboard, Purchase orders, and Receiving at 320, 375, 768, 1024, 1280, and 1440px. Double clicks approve one document, and the receiving form saves only from its last step.
- Independent recheck with the live API and database: the General Manager, Board, and Admin approval order, single receive and approve requests, screen widths, and Reject rights passed.
- Not run: Safari and Firefox, physical touch devices, paper or PDF print, the OrbStack image rebuild, and deployment.

### 2027-01-02 Increment 06 batch 1 (`redesign/letterhead`, pre-review implementer checks)

- `npm run lint`: passed (`eslint .`).
- `npx tsc --noEmit`: passed with zero errors.
- `npm run build`: passed (`next build --webpack`; prerendered `/`, `/_not-found`, `/icon.svg`, and `/manifest.json` with zero external Google Fonts references).
- `cd backend && go vet ./... && go test ./...`: passed (`cmd/server`, `internal/db`, `internal/handlers`), including new tests for `itemClass` in inventory rows and `created_at` timestamps on seeded `approval_logs`, `purchase_orders`, and `payment_requests`. `TestCleanupMigrationKeepsCurrentQuotationAndVendorInvoiceRows` skipped in the project container because `ACCUSTANDARD_TEST_DATABASE_URL` is unset.
- Not yet run on `redesign/letterhead`: OrbStack image rebuild, live HTTPS deployment, and independent browser QA (reserved for the reviewer).

### 2027-01-02 Live HTTPS, OrbStack, build, and repository hygiene verification (Increment 05 baseline)

- **Live HTTPS (`https://accustandard.delegateops.business` through Cloudflare Tunnel):**
  - `GET /`: HTTP `200` (`30239` bytes), `Cache-Control: no-cache`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`.
  - `GET /_next/static/media/569ce4b8f30dc480-s.p.woff2`: HTTP `200`, `Cache-Control: public, max-age=31536000, immutable`.
  - `GET /healthz`: HTTP `200` (`ok`).
  - `GET /api/v1/readiness`: HTTP `200` (`{"db":"connected","status":"ready"}`, `Cache-Control: no-store`).
  - `GET /api/v1/does-not-exist`: HTTP `404` (`{"error":"API route not found"}`).
  - Role boundary checks: missing `X-Demo-Role` returned `401`, invalid `X-Demo-Role: InvalidRole` returned `401`, and `POST /api/v1/demo/reset` as `Sales` returned `403`.
  - All 11 seeded reads (`/inventory`, `/rfqs`, `/approvals`, `/quotations`, `/vendor-invoices`, `/soa`, `/purchase-orders`, `/rfps`, `/qbo-queue`, `/audit-logs`, `/replenishment`) returned HTTP `200` with synthetic Philippines-only data.
  - Controlled mutation `POST /api/v1/quotations` as `Sales` returned HTTP `201` (`QTN-2026-HTTPS-CHECK`) and persisted in PostgreSQL 18; `POST /api/v1/demo/reset` as `Admin` returned HTTP `200` and restored canonical seed counts cleanly.
- **OrbStack runtime:** Both `accustandard-portfolio_db` (PostgreSQL 18.7) and `accustandard-portfolio_app` (14M Alpine image) report `Up (healthy)` on `accustandard-internal` and `cloudflared-network`; `/run/secrets/postgres_password` is readable by user `app` (`MODE=600 UID=100 GID=101`).
- **Build, test, and contract checks:**
  - `npm run lint && npx tsc --noEmit && npm run build`: passed (prerendered `/`, `/_not-found`, `/icon.svg`, and `/manifest.json`).
  - `cd backend && go vet ./... && go test ./...`: passed (`cmd/server`, `internal/db`, `internal/handlers`).
  - `bash scripts/check-demo-deployment-contract.sh`: passed (`Demo deployment contract: pass`); `docker compose -f deploy/demo/compose.yaml pull --dry-run` confirmed `accustandard-portfolio-app:latest` is skipped (`pull_policy: never`) while `postgres:18-alpine` pulls normally.
- **Repository hygiene:** Removed unreferenced frontend components (`QuotationPDF.tsx`, `StatementOfAccountPDF.tsx`, `SystemAlertModal.tsx`), hardened `.gitignore` and `.dockerignore` against secret, dump, override, and archive leaks, and confirmed zero censorship leaks across all tracked files.

### 2026-12-31 Visual and responsive QA

- Headless Chromium QA passed contrast checks across header tools, QBO controls, mobile drawer items, purchasing tabs, RFP actions, barcode controls, SOA controls, and startup import.
- Reflow checks at 320×800 and 640×800 passed for all seven roles with zero horizontal overflow. SOA row actions, approval buttons, role select, and modal close controls measured at least 44px. Zero external requests and zero console or page errors occurred.
