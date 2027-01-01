-- Remove the incompatible prototype schema before the current GORM schema runs.
-- Only obsolete prototype tables that the current runtime models never define
-- are eligible for cleanup. Current tables such as quotations, vendor_invoices,
-- purchase_orders, statement_of_accounts, and audit_logs must survive re-runs.

DO $$
BEGIN
  IF to_regclass('public.users') IS NOT NULL
     OR to_regclass('public.inventory') IS NOT NULL
     OR to_regclass('public.costing_history') IS NOT NULL
     OR to_regclass('public.rfqs') IS NOT NULL
     OR to_regclass('public.goods_receipts') IS NOT NULL
     OR to_regclass('public.requests_for_payment') IS NOT NULL
     OR to_regclass('public.statements_of_account') IS NOT NULL
  THEN
    DROP TABLE IF EXISTS
      users,
      inventory,
      costing_history,
      rfqs,
      goods_receipts,
      requests_for_payment,
      statements_of_account
    CASCADE;
  END IF;
END $$;
