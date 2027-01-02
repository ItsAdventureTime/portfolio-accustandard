# Technical Architecture and Internal Controls

This document describes the technical design, data flow, runtime boundary, and control rules for the **AccuStandard Medical ERP & Supply Chain Dashboard** portfolio demo.

## System overview

The browser loads a static Next.js 16.3 App Router export from a Cloudflare Worker. Requests to `/api/*` on the same address go through Cloudflare Tunnel to the Go server in `backend/cmd/server`, and PostgreSQL 19 stores all runtime data. The Go image also holds a copy of the site for local use and rollback. The UI hydrates lists from the API and keeps the same fictional records only as an offline fallback.

```text
Browser (https://accustandard.delegateops.business)
   |
   +-- /*  -> Worker "portfolio-accustandard" (static files)
   |
   v /api/* and /health*
Existing Cloudflare Tunnel -> accustandard-portfolio_app :8080
   |                              |
   |                              +-- copy of the site from /app/public
   |                              +-- /healthz
   |                              +-- /api/v1/* (chi/v5 + GORM)
   |                                    |
   |                                    v PostgreSQL :5432
   |                              accustandard-portfolio_db (postgres:19-alpine)
   |                              internal accustandard-internal
```

### Frontend shell

The app is one client-side workspace in `src/app/page.tsx` with seven permission-filtered modules: Executive Overview, Inventory, Sales (RFQ, quotations, ROI), SOA, Purchasing (POs, receiving, vendor invoices, three-way match), RFP, and User & Audit Logs. Shared components and utilities include:

- `src/lib/api.ts`: typed fetch wrapper for every Go endpoint, which adds the active demo role as `X-Demo-Role`.
- `src/lib/navigation.ts`: shared navigation registry driving the desktop side menu, mobile drawer, command palette, URL `?view=` mapping, and role-scoped counts.
- `src/lib/workflow.ts`: pure workflow wording helpers for purchase orders, payment requests, and quotations, plus UTC date and peso formatting.
- `src/lib/permissions.ts`: shared role model for allowed tabs, operation helpers, approval queues, reviewable POs, and role-scoped counts.
- `src/lib/demoData.ts`: the single source of the fictional records. The browser uses it offline, and `scripts/generate-demo-seed.mjs` writes both SQL seed files from it.
- `src/lib/useWorkspace.ts`: loads every list, keeps the connection state, and holds each save action with its live and offline path.
- `src/components/common/DialogFrame.tsx`: the one dialog (Radix Dialog) with a scrolling body, and fixed footer, plus `StepForm` for forms with several steps. `ConfirmDialog.tsx` asks before a rejection, removal, or reset.
- `src/components/common/RecordTable.tsx`: sortable record list with one open row, which becomes cards below 1024px.
- `src/components/common/ApprovalPath.tsx`: the approval steps of one document as a line with a state in words at every stop.
- `src/components/common/StockShelf.tsx` and `src/lib/stock.ts`: products over all their lots, with the ones that need attention first.
- `src/components/illustrations/ProductDrawing.tsx`: inline SVG drawings of the products, by SKU.
- `src/components/documents/PrintedDocuments.tsx`: the quotation, RFQ, and statement pages. Printing copies the page into a separate print root, so long documents run over several sheets.
- `src/components/common/NotificationCenter.tsx`: Radix Toast queue with explicit severity.
- `src/components/modals/DocumentPrintModal.tsx`: A4 preview and print button for those pages.
- `src/components/brand/AccustandardLogo.tsx`: inline vector brand mark with no raster dependency.

### Backend server

`backend/cmd/server/main.go` builds a `chi/v5` router and applies:

- Explicit HTTP timeouts (`ReadHeaderTimeout: 5s`, `ReadTimeout: 15s`, `WriteTimeout: 30s`, `IdleTimeout: 60s`, `MaxHeaderBytes: 1 << 20`) and graceful shutdown on `SIGINT` or `SIGTERM`.
- Baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`), and `X-Robots-Tag: noindex, nofollow, noarchive` to stay out of search results.
- `Cache-Control: no-store` on `/api/*`, including JSON 404 responses for unmatched API paths.
- `Cache-Control: public, max-age=31536000, immutable` on `/_next/static/*`, and `no-cache` on HTML documents.
- Static resolution through `os.DirFS` and `http.FileServerFS` with directory index lookup that does not rewrite requests to `/index.html` and trigger redirect loops. `os.DirFS` keeps backend tests fast and independent of `npm run build`.

### Database and startup order

`backend/internal/db/db.go` connects with GORM and runs startup steps in a fixed order:

1. PostgreSQL 19 becomes healthy (`pg_isready` healthcheck in Compose).
2. Schema scripts run in transactions: `003_cleanup_legacy_schema.sql`, `004_reconcile_runtime_columns.sql`, `005_inc02_schema.sql`.
3. GORM `AutoMigrate` applies the runtime models listed in `runtimeModels()`.
4. Idempotent seed scripts run in a transaction: `002_seed_data.sql`, then `006_inc02_seed_data.sql`.

`003` removes only obsolete prototype tables and preserves current runtime tables. `004` copies legacy `d_csstatus`, `dcs_status`, and `s_idate` values into `board_status` and `si_date` before dropping the old columns. See [`backend/migrations/README.md`](../backend/migrations/README.md) for table and seed rules.

## API and role boundary

The Go API provides the full demo workflow surface:

- Service: `GET /api/v1/health`, `GET /api/v1/readiness`, and `GET /healthz`.
- Inventory: `GET /api/v1/inventory`, `POST /api/v1/inventory/receive`, `POST /api/v1/inventory/stock`, `GET /api/v1/replenishment`.
- RFQs: `GET` and `POST /api/v1/rfqs`.
- Approvals: `GET /api/v1/approvals`, `POST /api/v1/approvals/{id}/approve`, `POST /api/v1/approvals/{id}/reject`.
- Quotations: `GET` and `POST /api/v1/quotations`, `POST /api/v1/quotations/{id}/submit`, `POST /api/v1/quotations/{id}/accept`.
- ROI: `GET /api/v1/roi`, `POST /api/v1/roi`, `POST /api/v1/roi/calculate`.
- Vendor invoices: `GET` and `POST /api/v1/vendor-invoices`, `POST /api/v1/vendor-invoices/{id}/match`.
- Statements of account: `GET /api/v1/soa`, `POST /api/v1/soa/allocate-collection`, `POST /api/v1/soa/rows`, `PUT /api/v1/soa/rows/{id}`, `DELETE /api/v1/soa/rows/{id}`.
- Purchase orders: `GET` and `POST /api/v1/purchase-orders`.
- RFPs: `GET` and `POST /api/v1/rfps`, `POST /api/v1/rfps/{id}/release`.
- QBO queue: `GET /api/v1/qbo-queue`, `POST /api/v1/qbo-queue/{id}/sync`.
- Audit and demo: `GET /api/v1/audit-logs`, `GET /api/v1/demo/status`, `POST /api/v1/demo/reset`.

Protected routes require `APP_ENV=demo` and a valid `X-Demo-Role` header from the seven allowed roles. Outside demo mode they return `503` and fail closed. Approval handlers read the simulated actor from request context instead of a caller-supplied JSON role. The route layer also checks allowed roles per operation, such as `Warehouse`/`Admin`/`General Manager` for stock entry, and `Bookkeeper`/`Admin`/`General Manager` for vendor invoice and SOA mutations. CORS allows `https://accustandard.delegateops.business` and does not share credentials. This header is a demo boundary, not authentication.

### Demo reset

Every change that succeeds writes the current time to the single row of the `demo_state` table. Once a minute, the Go server checks that time. If the last change is at least `DEMO_RESET_AFTER` old (`1h` by default), one transaction clears the runtime tables, loads the seed scripts, and adds an audit entry by `System`. The time is in PostgreSQL, so a server restart does not lose it. Any demo role can run the same reset at once. `GET /api/v1/demo/status` returns `changed` and `resetsAt`, which the app shows above each screen.

## COSO internal control architecture

### Segregation of duties

Every transaction uses its configured maker-checker-approver flow:

- Purchase orders route Purchasing and Accounting, then General Manager, with conditional Board Chairman approval based on `BOARD_PO_THRESHOLD`.
- RFPs route maker to General Manager, with conditional Board Chairman approval based on `BOARD_RFP_THRESHOLD`.
- Sales quotations route Sales Officer to Marketing Reviewer to General Manager. The Board stage does not apply to quotations.

A maker cannot approve their own document. Approval handlers reject self-approval and unauthorized role transitions. Marketing and the General Manager decide on quotations, so only Sales and Admin can submit a draft.

Two record rules support the finance steps:

- A sales invoice number exists once across all statements, and one check pays the invoices of one client.
- A vendor invoice that does not match can be replaced until the three-way match is confirmed. The audit log keeps the number, quantity, and amount of the replaced invoice.

### Purchasing three-way match

Receiving compares the approved purchase order quantity with the goods receipt and the vendor invoice:

- `POST /api/v1/inventory/receive` locks the PO row, validates status, and rejects non-positive or over-receipt quantities.
- A fully received PO remains `AWAITING_VENDOR_INVOICE` until a vendor invoice is matched.
- `POST /api/v1/vendor-invoices/{id}/match` compares the invoice against the PO and received quantities with a one-cent tolerance before marking the invoice `VERIFIED_3WAY`.
- Class 3 supplier POs require a linked customer PO. Open-PO shortage requests can order only the uncovered quantity when a shortage exception reason is supplied.

### Quotations and client acceptance

Quotations are stored with line items and status. Client acceptance requires a signer and signed attachment name, sets `CLIENT_APPROVED`, records the approval date and client PO reference, and enables fulfillment. A quotation cannot be accepted twice or from a status outside the awaiting-client stages.

### ROI and statements of account

ROI calculations are versioned per RFQ. Statement of account rows are added, updated, and deleted through the API with totals recalculated inside the transaction. Collection allocation validates that allocated amounts do not exceed the check amount.

### QBO handoff and audit

Users never post directly to accounting ledgers. Validated transactions enter the QBO export queue and sync actions update queue status as a demo stub; there is no live QuickBooks Online connection. Server-backed mutations write audit entries through `writeAuditEntry`.

## Visual system

The interface uses the "Supply shelf" system documented in [`DESIGN.md`](../DESIGN.md). Key points:

- Tailwind CSS v4 CSS-first tokens in `src/app/globals.css`: page ground (`#f1f4fc`), white panels (`#ffffff`), selected row (`#e7ebf9`), brand blue (`#2f4199`), brand navy (`#1b2a6b`), brand red (`#e51d24`, logo and the line under it only), and semantic waiting, done, and problem pairs.
- Local Archivo variable font (`wght`, `wdth`, including `₱`) loaded through `next/font/local` from `src/app/fonts/`, with SIL OFL 1.1 license and provenance record.
- Drawn products in the cap colors that laboratories know, always next to the product name or document number.
- 8px corners on controls, 14px on panels and dialogs, shadows limited to open menus, messages, and dialogs, and minimum control targets of 36px with a mouse and 44px on touch devices.
- Workflow status always stated in plain words via `src/lib/workflow.ts`, never by color alone.
- A 240px sticky blue side menu with the logo on white from 1024px, a mobile drawer and bottom navigation below 1024px, and URL-synced `?view=` navigation through `useSearchParams` and native History API.
- Shared `DialogFrame`, `RecordTable`, and Radix Toast notifications.

## Deployment runtime boundary

The demo runs as two containers through OrbStack Compose (`name: accustandard-portfolio`):

- `accustandard-portfolio_db`: `docker.io/library/postgres:19-alpine`, named volume `accustandard-portfolio_postgres_19` at `/var/lib/postgresql`, only on the internal `accustandard-internal`.
- `accustandard-portfolio_app`: locally built `accustandard-portfolio-app:latest` (`pull_policy: never`), internal port `8080`, no published host ports, joined to `accustandard-internal` and external `cloudflared-network` with alias `accustandard-portfolio-app`, plus OrbStack local HTTPS labels (`dev.orbstack.http-port=8080`, `dev.orbstack.domains=accustandard-portfolio-app.orb.local`).

`scripts/launch-orbstack-demo.sh` handles OrbStack startup, the external tunnel network, the file secret at `~/docker/portfolio/accustandard/secrets/postgres_password.txt` (mode `700` directory and `600` file), image build or archive load, and Compose startup with probes. See [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) for operator steps and Cloudflare Tunnel routing.

Production identity, sessions, and server-enforced authorization remain outside this demo's claim. See [`SECURITY.md`](../SECURITY.md).
