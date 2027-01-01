-- Seed Mock Data for AccuStandard Portfolio Demo PostgreSQL DB

-- Locations (Philippines only; no cities, provinces, or street addresses)
INSERT INTO locations (id, code, name, address, is_active)
VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'PH-NORTH', 'North Distribution Hub (Philippines)', 'Building 4, Cold-Chain Logistics Park, Philippines', true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'PH-CENTRAL', 'Central Cold-Chain Depot (Philippines)', 'Unit 12, Medical Distribution Zone, Philippines', true)
ON CONFLICT (code) DO NOTHING;

-- Master items and stock classes
INSERT INTO items (id, sku, barcode, description, category, unit, item_class, is_batch_tracked, is_expiry_tracked, is_serial_tracked, reorder_level, standard_price, cost_price)
VALUES
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'ACC-CULT-101', '480995550101', 'Blood Culture Calibration Control Kit, 24 vials', 'Supplies', 'Kits', 'Class 1 (Fast-Moving)', true, true, false, 50, 950.00, 500.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'ACC-CHEM-204', '480995550204', 'Clinical Chemistry Metabolic Panel Kit', 'Reagent', 'Boxes', 'Class 2 (Controlled)', true, true, false, 80, 1850.00, 1100.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'ACC-HEMA-309', '480995550309', '5-Part Hematology Lyse Reagent, 5L', 'Reagent', 'Bottles', 'Class 1 (Fast-Moving)', true, true, false, 100, 3200.00, 1800.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'ACC-URIN-412', '480995550412', '11-Parameter Urinalysis Test Strips, 100/canister', 'Supplies', 'Canisters', 'Class 1 (Fast-Moving)', true, true, false, 40, 650.00, 380.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'ACC-CHRO-905', '480995550905', 'HbA1c Ion-Exchange Chromatography Column', 'Equipment', 'Units', 'Class 3 (Short-Expiry / Special)', true, true, true, 2, 48000.00, 28000.00)
ON CONFLICT (sku) DO NOTHING;

-- Multi-location stock inventory
INSERT INTO inventory_stocks (id, location_id, item_id, batch_number, expiry_date, serial_number, qty_on_hand, qty_reserved)
VALUES
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'LOT-2026-A9', '2027-11-30 00:00:00+00', NULL, 45, 5),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'LOT-2026-B2', '2026-09-15 00:00:00+00', NULL, 120, 20),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'LOT-2026-C8', '2028-03-20 00:00:00+00', NULL, 200, 10),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'LOT-2026-D4', '2027-06-10 00:00:00+00', NULL, 85, 0)
ON CONFLICT (id) DO NOTHING;

-- Replenishment planner
INSERT INTO replenishment_items (id, sku, description, item_class, available_stock, reserved_stock, open_customer_demand, critical_level, proposed_order_qty, lead_time_days, supplier, linked_customer_po, status)
VALUES
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'ACC-CULT-101', 'Blood Culture Calibration Control Kit, 24 vials', 'Class 1 (Fast-Moving)', 40, 5, 30, 50, 60, 14, 'Kinetix BioReagents Corp.', 'N/A', 'REORDER_RECOMMENDED'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'ACC-CHEM-204', 'Clinical Chemistry Metabolic Panel Kit', 'Class 2 (Controlled)', 100, 20, 45, 80, 50, 21, 'HemaCore Instruments Ltd.', 'N/A', 'FORECAST_REVIEW'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'ACC-CHRO-905', 'HbA1c Ion-Exchange Chromatography Column', 'Class 3 (Short-Expiry / Special)', 2, 2, 5, 2, 5, 30, 'Chromatek Analytical Systems', 'CPO-2026-410', 'PO_LINKED_READY')
ON CONFLICT (sku) DO NOTHING;

-- RFQ seed
INSERT INTO rfq_items (id, rfq_no, customer_name, requested_by, census_per_day, lis_connectivity, expected_contract_months, marketing_roi_status, proposed_selling_price, landed_cost_per_unit, expected_margin_pct)
VALUES
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'RFQ-2026-0115', 'St. Claire General Hospital', 'Ethan Carter', 210, true, 36, 'ROI_COMPLETED', 48600.00, 28350.00, 41.67),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'RFQ-2026-0129', 'Harborview Diagnostic Laboratory', 'Nathan Reed', 115, false, 12, 'PENDING_ROI', 74250.00, 43500.00, 41.41)
ON CONFLICT (rfq_no) DO NOTHING;

-- Approval pipeline (COSO 4-layer) seed
INSERT INTO approval_logs (id, qrn, doc_type, maker, reviewer_status, gm_status, board_status, total_amount, created_at)
VALUES
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'QTN-2026-0418', 'Sales Quotation', 'Ethan Carter', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 48600.00, '2026-04-18 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'PO-2026-1204', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 168000.00, '2026-07-20 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFP-2026-0208', 'Request for Payment', 'Hannah Brooks', 'APPROVED', 'APPROVED', 'APPROVED', 16400.00, '2026-08-03 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'PO-2026-1219', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'PENDING', 'PENDING', 495000.00, '2026-08-10 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'PO-2026-1233', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 576000.00, '2026-08-05 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFP-2026-0215', 'Request for Payment', 'Hannah Brooks', 'APPROVED', 'PENDING', 'NOT_REQUIRED', 38900.00, '2026-08-17 00:00:00+00')
ON CONFLICT (id) DO NOTHING;

-- Statement of account (SOA) seed
INSERT INTO statement_of_accounts (id, soa_number, client_name, client_address, terms, salesperson, total_current_balance, amount_due, not_yet_due, prepared_by)
VALUES
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'SOA-2026-0301', 'St. Claire General Hospital', 'Main Hospital Campus, Philippines', '30 Days Net', 'Ethan Carter', 48750.00, 48750.00, 0.00, 'Hannah Brooks')
ON CONFLICT (soa_number) DO NOTHING;

INSERT INTO soa_items (id, soa_id, sales_invoice_no, dr_no, si_date, due_date, age_days, invoice_amount, amount_paid, invoice_balance, running_balance)
VALUES
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8410', 'DR-7302', '2026-06-18 00:00:00+00', '2026-07-18 00:00:00+00', 47, 22400.00, 0.00, 22400.00, 22400.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8429', 'DR-7318', '2026-06-26 00:00:00+00', '2026-07-26 00:00:00+00', 39, 6850.00, 0.00, 6850.00, 29250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8455', 'DR-7341', '2026-06-30 00:00:00+00', '2026-07-30 00:00:00+00', 35, 19500.00, 0.00, 19500.00, 48750.00)
ON CONFLICT (id) DO NOTHING;

-- Purchase orders seed
INSERT INTO purchase_orders (id, po_number, vendor_name, sku, item_description, item_class, linked_customer_po, po_qty, rr_qty_received, invoice_ref, total_amount, is_shortage_exception, shortage_reason, status, created_at)
VALUES
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'PO-2026-1204', 'Kinetix BioReagents Corp.', 'ACC-CULT-101', 'Blood Culture Calibration Control Kit, 24 vials', 'Class 1 (Fast-Moving)', 'N/A', 336, 336, 'KIN-VI-2408', 168000.00, false, NULL, 'AWAITING_VENDOR_INVOICE', '2026-07-20 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'PO-2026-1219', 'HemaCore Instruments Ltd.', 'ACC-CHEM-204', 'Clinical Chemistry Metabolic Panel Kit', 'Class 2 (Controlled)', 'N/A', 450, 0, 'Awaiting Receipt', 495000.00, true, 'Demand spike at Central Depot', 'PENDING_GM', '2026-08-10 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'PO-2026-1233', 'Meridian Labware & Buffers Inc.', 'ACC-HEMA-309', '5-Part Hematology Lyse Reagent, 5L', 'Class 1 (Fast-Moving)', 'N/A', 320, 320, 'MER-VI-9931', 576000.00, false, NULL, 'VERIFIED_3WAY', '2026-08-05 00:00:00+00')
ON CONFLICT (po_number) DO NOTHING;

-- Payment requests (RFP) seed
INSERT INTO payment_requests (id, rfp_number, payee, gl_account, description, amount, requested_by, status, created_at)
VALUES
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'RFP-2026-0208', 'ColdRoute Express Logistics', '6100 - Freight & Delivery', 'Cold-chain express shipping for hospital orders', 16400.00, 'Hannah Brooks', 'APPROVED_BOARD', '2026-08-03 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'RFP-2026-0215', 'Philippine Grid Power Utility', '6200 - Utilities Expense', 'Climate-control power bill for Central Depot', 38900.00, 'Hannah Brooks', 'PENDING_GM', '2026-08-17 00:00:00+00')
ON CONFLICT (rfp_number) DO NOTHING;

-- QBO sync queue seed
INSERT INTO qbo_queue_items (id, doc_type, doc_number, entity_name, amount, qbo_ref_id, sync_status, last_attempt, error_message)
VALUES
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Sales Invoice', 'INV-8410', 'St. Claire General Hospital', 22400.00, 'QBO-INV-8410', 'SYNCED', '2026-08-04 14:30:12+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Vendor Bill', 'PO-2026-1204 / KIN-VI-2408', 'Kinetix BioReagents Corp.', 168000.00, 'QBO-BILL-1204', 'SYNCED', '2026-08-04 15:10:45+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Customer Payment Collection', 'CHK-FICB-40812', 'St. Claire General Hospital', 35000.00, 'Awaiting Sync', 'QUEUED', '2026-08-05 08:45:00+00', '')
ON CONFLICT (id) DO NOTHING;

-- Audit logs seed
INSERT INTO audit_logs (id, timestamp, user_email, action)
VALUES
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', '02:55 PM', 'ethan.carter@accustandard.delegateops.business', 'Created Quotation QTN-2026-0418 for St. Claire General Hospital'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', '03:10 PM', 'lauren.mitchell@accustandard.delegateops.business', 'Reviewed and approved Quotation QTN-2026-0418'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', '03:14 PM', 'rachel.morgan@accustandard.delegateops.business', 'Approved Quotation QTN-2026-0418')
ON CONFLICT (id) DO NOTHING;
