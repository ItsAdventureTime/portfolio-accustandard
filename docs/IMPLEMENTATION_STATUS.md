# AccuStandard Implementation Status

**Last reviewed:** 2027-01-02
**Status:** The letterhead redesign of every screen, dialog, and printed document is on `main`. It has been live at `https://accustandard.delegateops.business` since 2027-01-02. Cloudflare Workers serves the site, and the API and PostgreSQL 19 run on the owner's Mac behind Cloudflare Tunnel.

## Current architecture

- **Public hosting:** `https://accustandard.delegateops.business`. The Worker `portfolio-accustandard` serves the static site. `/api/*` and `/health*` go through the existing macOS Cloudflare Tunnel (`http://accustandard-portfolio-app:8080` on `cloudflared-network`).
- **Local OrbStack HTTPS:** `https://accustandard-portfolio-app.orb.local` and `https://app.accustandard-portfolio.orb.local` via `dev.orbstack.http-port=8080` and `dev.orbstack.domains`, with zero published host ports.
- **Containers (`name: accustandard-portfolio`):**
  - `accustandard-portfolio_db`: `docker.io/library/postgres:19-alpine`, named volume `accustandard-portfolio_postgres_19` at `/var/lib/postgresql`, isolated on internal `accustandard-internal`.
  - `accustandard-portfolio_app`: locally built `accustandard-portfolio-app:latest` (`pull_policy: never`), unified Go server on internal port `8080`, joined to `accustandard-internal` and external `cloudflared-network` with alias `accustandard-portfolio-app`. No Nginx, Caddy, or extra web server container exists.
- **Alpine image policy:** `deploy/demo/Dockerfile` uses `docker.io/library/node:lts-alpine` for the frontend build, `docker.io/library/golang:alpine` for the static Go binary, and `docker.io/library/alpine:latest` for runtime. PostgreSQL runs on `docker.io/library/postgres:19-alpine`. Node.js is the only one of these with an LTS line. The others use the latest stable release.
- **Secret handling:** `./secrets/postgres_password.txt` (mode `700` directory, `600` file) mounts at `/run/secrets/postgres_password`. Non-secret configuration lives inline in `deploy/demo/compose.yaml` with no `.env` file.
- **Unified Go server:** `chi/v5` router, GORM against PostgreSQL 19, `http.FileServerFS(os.DirFS(staticDir))` for the Next.js export, explicit HTTP timeouts, baseline security headers, graceful shutdown, `/healthz`, JSON 404 for unknown `/api/*` paths, `no-store` API responses, immutable `/_next/static/*` caching, and `no-cache` HTML.
- **Database startup order:** PostgreSQL healthcheck, `003_cleanup_legacy_schema.sql`, `004_reconcile_runtime_columns.sql`, `005_inc02_schema.sql`, GORM `AutoMigrate`, then idempotent `002_seed_data.sql` and `006_inc02_seed_data.sql`.
- **Frontend:** Next.js 16.3.0 static export (`next build --webpack`), React 19.2, Tailwind CSS v4 CSS-first tokens, Radix UI primitives, and local Archivo variable font (`wght`, `wdth`, including `₱`) loaded through `next/font/local`.

## Implemented API surface

[`ARCHITECTURE.md`](ARCHITECTURE.md#api-and-role-boundary) lists every route and the roles that may use it.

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

The "Company letterhead" system is documented in [`DESIGN.md`](../DESIGN.md). The palette uses white canvas, tinted rail (`#f3f5fb`), brand blue (`#2f4199`), brand navy (`#1b2a6b`), brand red (`#e51d24`, logo and lower header rule only), and semantic waiting, done, and problem pairs. Workflow status is always written in plain words through `src/lib/workflow.ts`. Archivo is vendored in `src/app/fonts/Archivo-Variable.woff2` under SIL OFL 1.1 with a provenance record, and the app makes zero requests to Google Fonts. Controls use 3px corners (0px on table frames) and minimum target heights of 36px with a mouse and 44px on touch devices.

The first independent review of Increment 06 ran on 2027-01-02 against the Go API and PostgreSQL 18 and failed with two blockers, three major, and two minor findings. The fixes are in the code. A second review of the blockers and major findings passed on 2027-01-02 against the Go API and a fresh PostgreSQL 18 database.

## Demo and production boundary

- The API accepts a forgeable `X-Demo-Role` header only while `APP_ENV=demo`; outside demo mode protected routes fail closed with `503`.
- There is no login, session store, or production authorization. The on-screen role selector is a simulation.
- The QBO queue is a demo stub with no live QuickBooks Online integration.
- The dataset is synthetic and scoped to the Philippines. Addresses omit cities, provinces, streets, and ZIP codes.
- Attachment authorization, idempotency keys, immutable audit retention, and a production migration chain remain outside this demo.

## Open decisions

- The Compose file sets no Board limits, so new purchase orders and payment requests on the server end with the General Manager. The owner still has to choose the amounts.
- The printed statement separates invoices by age, with 30 days as the limit. The screen uses the due date. Both agree for the sample clients, which all have 30-day terms, and differ when a due date is set to anything else.

## Validation record

### 2027-01-02 Files kept out of the public repository

- `.gitignore` now also covers Cloudflare secret files (`.dev.vars`), tunnel credentials, browser recordings (`.har`), spreadsheets and mail exports, screenshots outside `docs/images/`, backups, and the local folders of AI tools. `.dockerignore` has the matching secret rules.
- `git ls-files -ci --exclude-standard` lists nothing, so no tracked file breaks a rule. Sample paths confirmed that private files are ignored and that source files, migrations, fonts, and guide images are not.
- The published files and all 27 published commits were searched for keys, tokens, passwords, email addresses, phone and tax numbers, personal folder paths, and office documents. None held a secret or client file.
- Not run: the website build, because the build container did not start. No source file changed.

### 2027-01-02 Lists, links, and motion

- Every record list now uses `RecordTable`, including the approvals on the Dashboard, purchase orders, and receiving. Document numbers and counts on the Dashboard open that record or filtered list.
- Tabs and filters stay in the address. Typed search text does not.
- `npm run lint`, `npx tsc --noEmit`, `npm run build:demo`, `npm run seed:check`, and `bash scripts/check-demo-deployment-contract.sh`: passed. The server code did not change, so the Go tests did not run.
- In a browser on the static build with sample data: eleven views at eleven widths from 320 to 1920 px had no sideways scroll, and no control below 768 px was lower than 44 px. On a 390 px phone, the inventory list went from 9.1 to 6.2 screens, statements from 6.2 to 4.6, purchase orders from 4.9 to 4.4, and the Dashboard from 4.5 to 4.1. The audit log stayed at 4.5.
- Also in the browser: approval on two screens, Back and Forward with a filter, a reload with wrong filter values, `More tools`, three dialogs, search to an invoice, and 18 focused rows below the sticky table head.
- Text and status colors on the selected and the green row background reach a contrast of at least 5.6:1.
- Fixed on the way: Back and Forward did not move focus to the page title, because the router drew the new screen first.
- Not run: the reduced-motion setting in a browser, a screen reader, a real phone, Safari, Firefox, and the live API.

### 2027-01-02 Website on Cloudflare Workers, PostgreSQL 19

- `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run seed:check`, and the static build: passed on Node.js 24. The image build passed on Node.js 26.
- `npx cf deploy ./out --dry-run`: passed with 54 files. Nothing was uploaded. A local Workers server returned the expected pages, 404 page, and headers.
- `gofmt -l`, `go vet ./...`, and `go test ./...`: passed on Go 1.27.5, including the migration test against PostgreSQL 19.0.
- The app image was built for `linux/arm64` with Alpine 3.25.1. `bash scripts/check-demo-deployment-contract.sh`: passed.
- Full rehearsal with an earlier image and PostgreSQL 18 in a separate Docker engine: backup, move to the new image and a new PostgreSQL 19 volume, return to the old image and volume with its records intact, and a restore of the backup into an empty database. All passed.
- PostgreSQL 19 refuses to start on the PostgreSQL 18 volume, so it uses its own volume.
- The live release is recorded in the next entry. The rehearsal used a readable password file, because Linux applies file ownership differently from OrbStack.

### 2027-01-02 Philippine sample data

- The fictional people, clients, suppliers, and payees now have Philippine names. New records cover a government district hospital, dengue combo tests, and HBsAg tests. No web search for the invented organization names found a real one.
- A check of `src/lib/demoData.ts` found no Sunday or national holiday among the document dates. Vendor invoices match their purchase orders, checks match the paid invoices, and every person, client, and supplier is listed.
- The seed files use `ON CONFLICT DO NOTHING` without a target, so a renamed record no longer clashes with an older row at startup.
- `npm run seed:check`, `npm run lint`, `npx tsc --noEmit`, `npm run build:demo`, `go vet ./...`, and `go test ./...` with PostgreSQL 19: passed.
- In a separate Docker engine, the new image started on a database with the earlier records. `POST /api/v1/demo/reset` then replaced them with the new ones.
- In a browser on the static build: the dashboard, purchase orders, quotations, inventory, statements, and audit log showed the new records. The dashboard fit a width of 390 px.
- Live since 2027-01-02: the owner loaded the new image, restarted both containers, and reset the sample data. Eleven API lists then held the new records and none of the earlier names. In a browser, the dashboard, statements, inventory, and audit log showed them with the label "live data". The database runs PostgreSQL 19.0.
- The owner deleted the PostgreSQL 18 volume, so the live setup can no longer return to the records from before the move.

### 2027-01-02 Page not found in the letterhead design

- `src/app/not-found.tsx` replaces the Next.js default page. It shows the logo, a short message, and a link to the dashboard.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build:demo`: passed.
- In a browser on the local static build: `/nope` and `/old/orders/12` returned 404 with the new page. It fit widths of 1024 px and 375 px, and the link opened the dashboard with the keyboard.
- The app image on the Mac still contains the earlier page, which visitors see only after a rollback from Workers.

### 2027-01-02 Live release, Cloudflare Workers and PostgreSQL 19

- The owner backed up the PostgreSQL 18 database, started the new containers, added the two routes without a Worker, and connected the repository to Workers Builds.
- Workers Builds built and deployed commit `3c79269` in 85 seconds, and GitHub shows the check as passed. The Worker took over the site at 05:57 UTC.
- From the Worker: `/` returned 200, `/index.html` redirected to `/`, and an unknown page returned 404 with the Next.js default page, which does not use the letterhead design. All three sent the security headers. The 10 files the start page loads returned 200 with one-year caching.
- From the Mac: `/healthz`, `/health`, and `/api/v1/readiness` returned 200 with the database connected. An unknown API path returned a JSON 404. Quotations returned 401 without a role and 200 as Admin. The app log shows that page requests no longer reach the Mac.
- In a browser: all eight screens opened with live data as General Manager, and the dashboard fit a phone width of 375 px. The only console error was Cloudflare's own analytics script, which Cloudflare adds to the page and the test browser blocks. No record was changed.
- Not run: saving a change on the live site, the offline view with the containers stopped, and a test restore of the live backup.

### 2027-01-02 Repository cleanup

- Changed documents, ignore rules, and package details only. The app and server code did not change.
- `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run seed:check`, and `npm run build`: passed. Lint covers the whole repository.
- `go vet ./...` and `go test ./...`: passed without the PostgreSQL test, which was skipped because no test database was set.
- All relative links in the Markdown files lead to an existing file and heading.
- The screenshots in `docs/images/` come from the static build with sample data.
- Not run: the deployment contract check, the OrbStack image build with the new `.dockerignore`, and deployment.

### 2027-01-02 Increment 07, redesign of every screen

- `npx tsc --noEmit`, `npx eslint src scripts`, `npm run build:demo`, and `npm run seed:check`: passed.
- `gofmt -l`, `go vet ./...`, and `go test ./...`: passed. The migration integration test ran for the first time against PostgreSQL 18 and passed.
- Live check with the Go server and a fresh PostgreSQL 18 database: approve, reject, ROI, new quotation through approval to client acceptance, vendor invoice, three-way match, receiving, check allocation, payment request and release, stock entry, purchase order, QuickBooks mark, and demo reset all saved without an error response.
- Browser check at 320, 375, 768, 1024, 1280, and 1440px on all eight screens: no sideways scroll.
- Independent review: two approval dead ends and thirteen smaller findings. All are fixed except the Board limits without a server setting, which need the owner's decision. The fixed server rules and dialogs were checked again against the live API and PostgreSQL 18.
- Motion recorded for dialogs and the menu, normal and reduced: reviewed without open findings. The record reveal, messages, and the phone sheet were checked in code only.
- `npm audit --omit=dev` reports advisories for Next.js 16.3.0 and three indirect packages. The deployed app is a static export without a Next.js server, and the packages were not upgraded.
- Not run: Safari and Firefox, physical touch devices, camera scanning, paper print, the OrbStack image rebuild, and deployment.

### 2027-01-02 Increment 06 review fixes

- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `cd backend && go vet ./... && go test ./...`: passed. A new test covers a General Manager stage that is pending together with the Board stage.
- Browser check of the static build in offline mode: no sideways scroll on Dashboard, Purchase orders, and Receiving at 320, 375, 768, 1024, 1280, and 1440px. Double clicks approve one document, and the receiving form saves only from its last step.
- Independent recheck with the live API and database: the General Manager, Board, and Admin approval order, single receive and approve requests, screen widths, and Reject rights passed.
- Not run: Safari and Firefox, physical touch devices, paper or PDF print, the OrbStack image rebuild, and deployment.

### 2027-01-02 Increment 06 batch 1 (checks before the review)

- `npm run lint`: passed (`eslint .`).
- `npx tsc --noEmit`: passed with zero errors.
- `npm run build`: passed (`next build --webpack`; prerendered `/`, `/_not-found`, `/icon.svg`, and `/manifest.json` with zero external Google Fonts references).
- `cd backend && go vet ./... && go test ./...`: passed (`cmd/server`, `internal/db`, `internal/handlers`), including new tests for `itemClass` in inventory rows and `created_at` timestamps on seeded `approval_logs`, `purchase_orders`, and `payment_requests`. `TestCleanupMigrationKeepsCurrentQuotationAndVendorInvoiceRows` skipped in the project container because `ACCUSTANDARD_TEST_DATABASE_URL` is unset.
- Not run at that time: OrbStack image rebuild, live HTTPS deployment, and independent browser QA (reserved for the reviewer).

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
