-- Runtime schema extension: quotations, ROI calculations, and vendor invoices.
-- Existing runtime tables keep their data; AutoMigrate reconciles any remaining
-- column differences after this script runs.

CREATE TABLE IF NOT EXISTS public.quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  qrn text NOT NULL UNIQUE,
  rfq_no text NOT NULL DEFAULT '',
  roi_id uuid,
  quotation_date text NOT NULL,
  client_name text NOT NULL,
  client_facility text NOT NULL,
  client_address text NOT NULL,
  item_description text NOT NULL,
  packaging text NOT NULL,
  unit_price numeric(12,2) NOT NULL,
  quantity bigint NOT NULL DEFAULT 1,
  total_price numeric(12,2) NOT NULL,
  status text NOT NULL DEFAULT 'DRAFT',
  client_approval_evidence text,
  client_approval_date text,
  client_po_reference text,
  is_fulfillment_allowed boolean NOT NULL DEFAULT false,
  items_json text NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.roi_calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_no text NOT NULL,
  rfq_id uuid,
  roi_no text NOT NULL,
  version bigint NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  machine_usd numeric(14,2) NOT NULL,
  exchange_rate numeric(14,4) NOT NULL,
  shipping_pct numeric(8,4) NOT NULL,
  lis_connectivity numeric(14,2) NOT NULL,
  avr_cost numeric(14,2) NOT NULL,
  ups_cost numeric(14,2) NOT NULL,
  demo_reagents numeric(14,2) NOT NULL,
  representation numeric(14,2) NOT NULL,
  daily_volume bigint NOT NULL,
  tests_per_kit bigint NOT NULL,
  pms_cost numeric(14,2) NOT NULL,
  troubleshooting_cost numeric(14,2) NOT NULL,
  sponsorship_cost numeric(14,2) NOT NULL,
  christmas_party_cost numeric(14,2) NOT NULL,
  clinical_conference_cost numeric(14,2) NOT NULL,
  incentive_cost numeric(14,2) NOT NULL,
  sales_collection_cost numeric(14,2) NOT NULL,
  training_cost numeric(14,2) NOT NULL,
  acc_chro_905_offer_price numeric(14,2) NOT NULL,
  acc_chem_204_offer_price numeric(14,2) NOT NULL,
  machine_php numeric(14,2) NOT NULL,
  shipping_fee numeric(14,2) NOT NULL,
  total_machine_cost numeric(14,2) NOT NULL,
  accessories_total numeric(14,2) NOT NULL,
  pre_installation_total numeric(14,2) NOT NULL,
  total_upfront_investment numeric(14,2) NOT NULL,
  monthly_volume bigint NOT NULL,
  kits_per_month numeric(14,4) NOT NULL,
  spare_parts_cost numeric(14,2) NOT NULL,
  total_post_installation numeric(14,2) NOT NULL,
  acc_chro_905_landed numeric(14,2) NOT NULL,
  acc_chro_905_tax numeric(14,2) NOT NULL,
  acc_chro_905_net numeric(14,2) NOT NULL,
  acc_chro_905_unit_margin numeric(14,2) NOT NULL,
  acc_chro_905_total_margin numeric(14,2) NOT NULL,
  acc_chem_204_landed numeric(14,2) NOT NULL,
  acc_chem_204_tax numeric(14,2) NOT NULL,
  acc_chem_204_net numeric(14,2) NOT NULL,
  acc_chem_204_unit_margin numeric(14,2) NOT NULL,
  acc_chem_204_total_margin numeric(14,2) NOT NULL,
  total_reagent_margin numeric(14,2) NOT NULL,
  net_annual_contribution numeric(14,2) NOT NULL,
  roi_years numeric(14,4) NOT NULL,
  created_at timestamptz DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.vendor_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text NOT NULL UNIQUE,
  po_number text NOT NULL,
  vendor_name text NOT NULL,
  invoice_date text NOT NULL,
  total_amount numeric(12,2) NOT NULL,
  tax_amount numeric(12,2) NOT NULL DEFAULT 0,
  invoiced_qty bigint NOT NULL DEFAULT 0,
  unit_price numeric(12,2) NOT NULL DEFAULT 0,
  attachment_name text NOT NULL,
  remarks text NOT NULL DEFAULT '',
  match_status text NOT NULL DEFAULT 'PENDING',
  matched_at timestamptz,
  created_at timestamptz DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_roi_calculations_rfq_no ON public.roi_calculations (rfq_no);
CREATE INDEX IF NOT EXISTS idx_vendor_invoices_po_number ON public.vendor_invoices (po_number);

DO $$
BEGIN
  IF to_regclass('public.rfq_items') IS NOT NULL THEN
    ALTER TABLE public.rfq_items
      ADD COLUMN IF NOT EXISTS active_roi_id uuid;
  END IF;

  IF to_regclass('public.payment_requests') IS NOT NULL THEN
    ALTER TABLE public.payment_requests
      ADD COLUMN IF NOT EXISTS po_number text NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS vendor_invoice_number text NOT NULL DEFAULT '';
  END IF;
END $$;
