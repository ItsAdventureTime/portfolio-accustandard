# Demo migration boundary

Do not treat any SQL file here as an acceptance migration. The current runtime is a portfolio demo and does not run a production migration chain.

## Startup order

The Go server in `backend/internal/db/db.go` runs startup steps in a fixed order inside the Compose stack:

1. PostgreSQL 19 passes its `pg_isready` healthcheck.
2. Schema scripts run in transactions: `003_cleanup_legacy_schema.sql`, `004_reconcile_runtime_columns.sql`, `005_inc02_schema.sql`, `007_demo_state.sql`.
3. GORM `AutoMigrate` applies every model in `runtimeModels()`.
4. Idempotent seed scripts run in a transaction: `002_seed_data.sql`, then `006_inc02_seed_data.sql`.

## Script behavior

Both seed files are generated from `src/lib/demoData.ts` by `npm run seed:sql`. Do not edit them by hand; `npm run seed:check` fails when they differ.

- `002_seed_data.sql` loads the canonical synthetic dataset for locations, items, inventory, replenishment, RFQs, approvals, statements of account, SOA rows, purchase orders, payment requests, QBO queue items, and audit entries. Inserts use `ON CONFLICT ... DO NOTHING` so restarts are safe.
- `003_cleanup_legacy_schema.sql` removes only obsolete prototype tables that the current runtime models never define. Current tables such as `quotations`, `vendor_invoices`, `purchase_orders`, `statement_of_accounts`, and `audit_logs` survive reruns. The script does not create a backup.
- `004_reconcile_runtime_columns.sql` copies values from legacy GORM aliases `d_csstatus`, `dcs_status`, and `s_idate` into the canonical columns `board_status` and `si_date`, then drops the old columns. It is idempotent and runs before `AutoMigrate`.
- `005_inc02_schema.sql` creates `quotations`, `roi_calculations`, and `vendor_invoices` when missing and adds ROI and vendor-invoice columns to existing runtime tables.
- `006_inc02_seed_data.sql` inserts six synthetic quotations (`QTN-2026-0418` to `QTN-2026-0538`) and two vendor invoices (`HAB-VI-2408`, `LAO-VI-9931`) with `ON CONFLICT DO NOTHING`.
- `007_demo_state.sql` creates `demo_state`, one row with the time of the last change. The demo reset empties that time. The table is not in `demoTableNames`, because a reset must not delete the row.

Seed targets use GORM's default pluralized snake_case table names derived from `backend/internal/models/`. Do not add singular table overrides or rename seed targets without updating the model-derived contract and its regression test. Seed UUID literals must remain valid PostgreSQL UUIDs; backend tests cover the canonical acronym-column and seed-target contracts.

`POST /api/v1/demo/reset` uses `TruncateDemoData` and `SeedDemoData` in one transaction to clear all runtime tables listed in `demoTableNames` and reload the canonical seed data. It requires `APP_ENV=demo` and accepts every demo role. The server runs the same reset by itself an hour after the last change.

Before a production cutover, replace this demo boundary with one versioned PostgreSQL migration chain, a migration ledger, rollback policy, and integration tests against PostgreSQL 19.
