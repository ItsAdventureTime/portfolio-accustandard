-- Generated from src/lib/demoData.ts by `npm run seed:sql`. Do not edit by hand.
-- Fictional sample data only: no real company, person, address, or amount.

-- Locations
INSERT INTO locations (id, code, name, address, is_active)
VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'PH-NORTH', 'North Distribution Hub (Philippines)', 'Philippines', true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'PH-CENTRAL', 'Central Cold-Chain Depot (Philippines)', 'Philippines', true)
ON CONFLICT (code) DO NOTHING;

-- Items
INSERT INTO items (id, sku, barcode, description, category, unit, item_class, is_batch_tracked, is_expiry_tracked, is_serial_tracked, reorder_level, standard_price, cost_price)
VALUES
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'ACC-CULT-101', '480995550101', 'Blood Culture Calibration Control Kit, 24 vials', 'Supplies', 'Kits', 'Class 1 (Fast-Moving)', true, true, false, 50, 950.00, 500.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'ACC-CHEM-204', '480995550204', 'Clinical Chemistry Metabolic Panel Kit', 'Reagent', 'Boxes', 'Class 2 (Controlled)', true, true, false, 80, 1850.00, 1100.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'ACC-CHEM-218', '480995550218', 'Liver Function Reagent Set, 4 x 50 mL', 'Reagent', 'Boxes', 'Class 2 (Controlled)', true, true, false, 30, 2430.00, 1450.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'ACC-HEMA-309', '480995550309', '5-Part Hematology Lyse Reagent, 5 L', 'Reagent', 'Bottles', 'Class 1 (Fast-Moving)', true, true, false, 100, 3200.00, 1800.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'ACC-HEMA-315', '480995550315', 'Hematology Tri-Level Control, 6 x 3 mL', 'Reagent', 'Boxes', 'Class 2 (Controlled)', true, true, false, 20, 6900.00, 4200.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'ACC-URIN-412', '480995550412', '11-Parameter Urinalysis Test Strips, 100 per canister', 'Supplies', 'Canisters', 'Class 1 (Fast-Moving)', true, true, false, 40, 650.00, 380.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'ACC-IMMU-520', '480995550520', 'Troponin I Rapid Test Cassettes, 25 per box', 'Reagent', 'Boxes', 'Class 1 (Fast-Moving)', true, true, false, 60, 2950.00, 1650.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'ACC-IMMU-533', '480995550533', 'TSH Immunoassay Reagent Pack, 100 tests', 'Reagent', 'Packs', 'Class 2 (Controlled)', true, true, false, 15, 8900.00, 5600.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'ACC-COAG-610', '480995550610', 'Prothrombin Time Reagent, 10 x 4 mL', 'Reagent', 'Boxes', 'Class 2 (Controlled)', true, true, false, 25, 3850.00, 2300.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', 'ACC-VACU-701', '480995550701', 'EDTA Blood Collection Tubes, 3 mL, 100 per tray', 'Supplies', 'Trays', 'Class 1 (Fast-Moving)', true, true, false, 150, 690.00, 420.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ACC-MICR-830', '480995550830', 'Blood Agar Plates, 10 per pack', 'Supplies', 'Packs', 'Class 3 (Short-Expiry / Special)', true, true, false, 40, 290.00, 210.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ACC-CHRO-905', '480995550905', 'HbA1c Ion-Exchange Chromatography Column', 'Equipment', 'Units', 'Class 3 (Short-Expiry / Special)', true, true, true, 2, 48600.00, 28000.00)
ON CONFLICT (sku) DO NOTHING;

-- Stock lots
INSERT INTO inventory_stocks (id, location_id, item_id, batch_number, expiry_date, serial_number, qty_on_hand, qty_reserved)
VALUES
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'LOT-2026-A9', '2027-11-30 00:00:00+00', NULL, 45, 5),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'LOT-2026-B2', '2027-02-15 00:00:00+00', NULL, 120, 20),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'LOT-2026-B7', '2027-10-31 00:00:00+00', NULL, 60, 15),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'LOT-2026-E3', '2027-08-31 00:00:00+00', NULL, 64, 12),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'LOT-2026-C8', '2028-03-20 00:00:00+00', NULL, 200, 10),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'LOT-2026-F1', '2027-03-20 00:00:00+00', NULL, 18, 6),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'LOT-2026-D4', '2027-06-10 00:00:00+00', NULL, 85, 0),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'LOT-2026-G5', '2028-01-31 00:00:00+00', NULL, 140, 40),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'LOT-2026-G2', '2027-01-25 00:00:00+00', NULL, 22, 0),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'LOT-2026-H4', '2027-09-30 00:00:00+00', NULL, 30, 12),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'LOT-2026-J2', '2027-05-31 00:00:00+00', NULL, 41, 10),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', 'LOT-2026-K6', '2028-06-30 00:00:00+00', NULL, 420, 120),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', 'LOT-2026-K3', '2028-02-28 00:00:00+00', NULL, 160, 0),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'LOT-2026-M9', '2027-01-16 00:00:00+00', NULL, 34, 10),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'LOT-2026-N1', '2027-12-31 00:00:00+00', 'CHR-26-0071', 4, 2)
ON CONFLICT (id) DO NOTHING;

-- Replenishment plan
INSERT INTO replenishment_items (id, sku, description, item_class, available_stock, reserved_stock, open_customer_demand, critical_level, proposed_order_qty, lead_time_days, supplier, linked_customer_po, status)
VALUES
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'ACC-CULT-101', 'Blood Culture Calibration Control Kit, 24 vials', 'Class 1 (Fast-Moving)', 40, 5, 30, 50, 60, 14, 'Kinetix BioReagents Corp.', 'N/A', 'REORDER_RECOMMENDED'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'ACC-HEMA-315', 'Hematology Tri-Level Control, 6 x 3 mL', 'Class 2 (Controlled)', 12, 6, 16, 20, 30, 21, 'Meridian Labware & Buffers Inc.', 'N/A', 'REORDER_RECOMMENDED'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'ACC-CHEM-204', 'Clinical Chemistry Metabolic Panel Kit', 'Class 2 (Controlled)', 145, 35, 95, 80, 50, 21, 'HemaCore Instruments Ltd.', 'N/A', 'FORECAST_REVIEW'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'ACC-MICR-830', 'Blood Agar Plates, 10 per pack', 'Class 3 (Short-Expiry / Special)', 24, 10, 40, 40, 60, 7, 'ClearDrop Clinical Supplies', 'CPO-2026-418', 'PO_LINKED_READY'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'ACC-CHRO-905', 'HbA1c Ion-Exchange Chromatography Column', 'Class 3 (Short-Expiry / Special)', 2, 2, 5, 2, 5, 30, 'Chromatek Analytical Systems', 'CPO-2026-410', 'PO_LINKED_READY')
ON CONFLICT (sku) DO NOTHING;

-- Requests for quotation
INSERT INTO rfq_items (id, rfq_no, received_date, customer_name, requested_by, facility_ownership, institutional_character, setup_type, rtu_census_attachment_name, census_per_day, lis_connectivity, existing_machine, existing_supplier, expected_contract_months, special_request, remarks, marketing_roi_status, proposed_selling_price, landed_cost_per_unit, expected_margin_pct, current_stage)
VALUES
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'RFQ-2026-0115', '2026-10-26', 'St. Claire General Hospital', 'Ethan Carter', 'Private', 'Tertiary hospital', 'New installation', 'St_Claire_3_Month_Test_Census.pdf', 210, true, 'HemaCore HC-580', 'HemaCore Instruments Ltd.', 36, 'Two-way connection to the hospital laboratory system', 'The client wants the column installed in January.', 'ROI_COMPLETED', 48600.00, 28350.00, 41.67, 'CONVERTED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'RFQ-2026-0122', '2026-11-12', 'Pinecrest Community Medical Center', 'Nathan Reed', 'Private', 'Community hospital', 'Reagent supply', 'Pinecrest_3_Month_Test_Census.pdf', 140, false, 'CellTrack CT-240', 'Meridian Labware & Buffers Inc.', 24, 'Monthly deliveries on the first working day', 'The client accepted the quotation on Dec 9.', 'ROI_COMPLETED', 137400.00, 79200.00, 42.36, 'CONVERTED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFQ-2026-0126', '2026-11-17', 'Millbrook Community Health Center', 'Nathan Reed', 'Government', 'Health center', 'Consumables supply', '', 65, false, '', 'ClearDrop Clinical Supplies', 12, 'Weekly delivery of fresh plates', 'Closed after the General Manager rejected the margin.', 'ROI_COMPLETED', 23200.00, 16800.00, 27.59, 'CLOSED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'RFQ-2026-0129', '2026-11-19', 'Harborview Diagnostic Laboratory', 'Ethan Carter', 'Private', 'Diagnostic laboratory', 'Upgrade', '', 115, false, 'CellTrack CT-240', 'ClearDrop Clinical Supplies', 12, 'One year of preventive maintenance', 'The client still has to send the 3-month test census.', 'PENDING_ROI', 74250.00, 44200.00, 40.47, 'DRAFT'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'RFQ-2026-0134', '2026-12-03', 'Westbrook Pathology & Reference Lab', 'Nathan Reed', 'Private', 'Reference laboratory', 'Reagent supply', 'Westbrook_3_Month_Test_Census.pdf', 180, true, 'Immunara IX-90', 'Chromatek Analytical Systems', 24, 'Keep one lot number for each quarter', 'The quotation is with the General Manager.', 'ROI_COMPLETED', 106800.00, 67200.00, 37.08, 'CONVERTED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFQ-2026-0146', '2026-12-22', 'Pinecrest Community Medical Center', 'Ethan Carter', 'Private', 'Community hospital', 'Upgrade', 'Pinecrest_Hematology_Census.pdf', 155, true, 'CellTrack CT-240', 'Meridian Labware & Buffers Inc.', 36, 'Training for two shifts', 'The client wants results within 30 minutes.', 'PENDING_ROI', 192000.00, 108000.00, 43.75, 'PENDING_MARKETING_ROI')
ON CONFLICT (rfq_no) DO NOTHING;

-- Approvals
INSERT INTO approval_logs (id, qrn, doc_type, maker, reviewer_status, gm_status, board_status, total_amount, created_at)
VALUES
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'QTN-2026-0418', 'Sales Quotation', 'Ethan Carter', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 48600.00, '2026-11-10 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'PO-2026-1204', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 168000.00, '2026-12-04 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFP-2026-0208', 'Request for Payment', 'Hannah Brooks', 'APPROVED', 'APPROVED', 'APPROVED', 16400.00, '2026-12-08 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'PO-2026-1219', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'PENDING', 'PENDING', 495000.00, '2026-12-19 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'PO-2026-1233', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 576000.00, '2026-12-23 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFP-2026-0215', 'Request for Payment', 'Hannah Brooks', 'APPROVED', 'PENDING', 'NOT_REQUIRED', 38900.00, '2026-12-15 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'QTN-2026-0497', 'Sales Quotation', 'Nathan Reed', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 137400.00, '2026-12-02 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'QTN-2026-0509', 'Sales Quotation', 'Nathan Reed', 'APPROVED', 'REJECTED', 'NOT_REQUIRED', 23200.00, '2026-12-07 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'QTN-2026-0531', 'Sales Quotation', 'Nathan Reed', 'APPROVED', 'PENDING', 'NOT_REQUIRED', 106800.00, '2026-12-17 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', 'QTN-2026-0538', 'Sales Quotation', 'Ethan Carter', 'PENDING', 'PENDING', 'NOT_REQUIRED', 156500.00, '2026-12-21 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'PO-2026-1187', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 72500.00, '2026-11-20 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'PO-2026-1192', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'REJECTED', 'NOT_REQUIRED', 456000.00, '2026-11-24 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'PO-2026-1198', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 252000.00, '2026-11-27 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'PO-2026-1211', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 92000.00, '2026-12-10 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'PO-2026-1226', 'Purchase Order', 'Daniel Foster', 'PENDING', 'PENDING', 'NOT_REQUIRED', 330000.00, '2026-12-21 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'PO-2026-1229', 'Purchase Order', 'Daniel Foster', 'APPROVED', 'APPROVED', 'PENDING', 504000.00, '2026-12-22 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', 'RFP-2026-0201', 'Request for Payment', 'Hannah Brooks', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 27500.00, '2026-11-26 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', 'RFP-2026-0211', 'Request for Payment', 'Claire Bennett', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 8750.00, '2026-12-11 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a19', 'RFP-2026-0219', 'Request for Payment', 'Claire Bennett', 'APPROVED', 'APPROVED', 'PENDING', 186000.00, '2026-12-18 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a20', 'RFP-2026-0222', 'Request for Payment', 'Claire Bennett', 'APPROVED', 'REJECTED', 'NOT_REQUIRED', 9300.00, '2026-12-20 00:00:00+00')
ON CONFLICT (id) DO NOTHING;

-- Statements of account
INSERT INTO statement_of_accounts (id, soa_number, client_name, client_address, terms, salesperson, total_current_balance, amount_due, not_yet_due, prepared_by)
VALUES
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'SOA-2026-0301', 'St. Claire General Hospital', 'Philippines', '30 days', 'Ethan Carter', 48750.00, 29250.00, 19500.00, 'Hannah Brooks'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'SOA-2026-0302', 'Harborview Diagnostic Laboratory', 'Philippines', '45 days', 'Ethan Carter', 84650.00, 21250.00, 63400.00, 'Hannah Brooks'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'SOA-2026-0303', 'Pinecrest Community Medical Center', 'Philippines', '30 days', 'Nathan Reed', 166300.00, 28900.00, 137400.00, 'Hannah Brooks'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'SOA-2026-0304', 'Westbrook Pathology & Reference Lab', 'Philippines', '60 days', 'Nathan Reed', 63550.00, 0.00, 63550.00, 'Claire Bennett')
ON CONFLICT (soa_number) DO NOTHING;

-- Statement invoices
INSERT INTO soa_items (id, soa_id, sales_invoice_no, dr_no, si_date, due_date, age_days, invoice_amount, amount_paid, invoice_balance, running_balance)
VALUES
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8392', 'DR-7284', '2026-10-20 00:00:00+00', '2026-11-19 00:00:00+00', 72, 35000.00, 35000.00, 0.00, 0.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8410', 'DR-7302', '2026-11-12 00:00:00+00', '2026-12-12 00:00:00+00', 49, 22400.00, 0.00, 22400.00, 22400.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8429', 'DR-7318', '2026-11-26 00:00:00+00', '2026-12-26 00:00:00+00', 35, 6850.00, 0.00, 6850.00, 29250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8455', 'DR-7341', '2026-12-15 00:00:00+00', '2027-01-14 00:00:00+00', 16, 19500.00, 0.00, 19500.00, 48750.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'INV-8402', 'DR-7293', '2026-10-30 00:00:00+00', '2026-12-14 00:00:00+00', 62, 41250.00, 20000.00, 21250.00, 21250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'INV-8437', 'DR-7325', '2026-12-02 00:00:00+00', '2027-01-16 00:00:00+00', 29, 63400.00, 0.00, 63400.00, 84650.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'INV-8421', 'DR-7311', '2026-11-20 00:00:00+00', '2026-12-20 00:00:00+00', 41, 28900.00, 0.00, 28900.00, 28900.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'INV-8461', 'DR-7346', '2026-12-18 00:00:00+00', '2027-01-17 00:00:00+00', 13, 137400.00, 0.00, 137400.00, 166300.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'INV-8388', 'DR-7279', '2026-10-14 00:00:00+00', '2026-12-13 00:00:00+00', 78, 58600.00, 58600.00, 0.00, 0.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'INV-8444', 'DR-7332', '2026-12-08 00:00:00+00', '2027-02-06 00:00:00+00', 23, 45250.00, 0.00, 45250.00, 45250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'INV-8466', 'DR-7351', '2026-12-22 00:00:00+00', '2027-02-20 00:00:00+00', 9, 18300.00, 0.00, 18300.00, 63550.00)
ON CONFLICT (id) DO NOTHING;

-- Collected checks
INSERT INTO collection_payments (id, check_no, bank, amount, allocated_total, unapplied_credit, created_at)
VALUES
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'CHK-FICB-40812', 'First Islands Commercial Bank (FICB)', 35000.00, 35000.00, 0.00, '2026-12-16 00:00:00+00'),
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'CHK-FICB-40877', 'First Islands Commercial Bank (FICB)', 20000.00, 20000.00, 0.00, '2026-12-21 00:00:00+00'),
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'CHK-NMSB-11874', 'Northern Mutual Savings Bank (NMSB)', 58600.00, 58600.00, 0.00, '2026-12-10 00:00:00+00')
ON CONFLICT (check_no) DO NOTHING;

-- Purchase orders
INSERT INTO purchase_orders (id, po_number, vendor_name, sku, item_description, item_class, linked_customer_po, po_qty, rr_qty_received, invoice_ref, total_amount, is_shortage_exception, shortage_reason, status, created_at)
VALUES
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'PO-2026-1187', 'Meridian Labware & Buffers Inc.', 'ACC-CHEM-218', 'Liver Function Reagent Set, 4 x 50 mL', 'Class 2 (Controlled)', 'N/A', 50, 50, 'Awaiting Receipt', 72500.00, false, NULL, 'AWAITING_VENDOR_INVOICE', '2026-11-20 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'PO-2026-1192', 'ClearDrop Clinical Supplies', 'ACC-URIN-412', '11-Parameter Urinalysis Test Strips, 100 per canister', 'Class 1 (Fast-Moving)', 'N/A', 1200, 0, 'Awaiting Receipt', 456000.00, false, NULL, 'REJECTED', '2026-11-24 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'PO-2026-1198', 'ClearDrop Clinical Supplies', 'ACC-VACU-701', 'EDTA Blood Collection Tubes, 3 mL, 100 per tray', 'Class 1 (Fast-Moving)', 'N/A', 600, 350, 'Awaiting Receipt', 252000.00, false, NULL, 'PARTIALLY_RECEIVED', '2026-11-27 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'PO-2026-1204', 'Kinetix BioReagents Corp.', 'ACC-CULT-101', 'Blood Culture Calibration Control Kit, 24 vials', 'Class 1 (Fast-Moving)', 'N/A', 336, 336, 'KIN-VI-2408', 168000.00, false, NULL, 'AWAITING_VENDOR_INVOICE', '2026-12-04 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'PO-2026-1211', 'Meridian Labware & Buffers Inc.', 'ACC-COAG-610', 'Prothrombin Time Reagent, 10 x 4 mL', 'Class 2 (Controlled)', 'N/A', 40, 0, 'Awaiting Receipt', 92000.00, false, NULL, 'APPROVED', '2026-12-10 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'PO-2026-1219', 'HemaCore Instruments Ltd.', 'ACC-CHEM-204', 'Clinical Chemistry Metabolic Panel Kit', 'Class 2 (Controlled)', 'N/A', 450, 0, 'Awaiting Receipt', 495000.00, true, 'Demand spike at Central Depot', 'PENDING_GM', '2026-12-19 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'PO-2026-1226', 'Kinetix BioReagents Corp.', 'ACC-IMMU-520', 'Troponin I Rapid Test Cassettes, 25 per box', 'Class 1 (Fast-Moving)', 'N/A', 200, 0, 'Awaiting Receipt', 330000.00, false, NULL, 'PENDING_ACCOUNTING', '2026-12-21 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'PO-2026-1229', 'Chromatek Analytical Systems', 'ACC-IMMU-533', 'TSH Immunoassay Reagent Pack, 100 tests', 'Class 2 (Controlled)', 'N/A', 90, 0, 'Awaiting Receipt', 504000.00, false, NULL, 'PENDING_BOARD', '2026-12-22 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'PO-2026-1233', 'Meridian Labware & Buffers Inc.', 'ACC-HEMA-309', '5-Part Hematology Lyse Reagent, 5 L', 'Class 1 (Fast-Moving)', 'N/A', 320, 320, 'MER-VI-9931', 576000.00, false, NULL, 'VERIFIED_3WAY', '2026-12-23 00:00:00+00')
ON CONFLICT (po_number) DO NOTHING;

-- Payment requests
INSERT INTO payment_requests (id, rfp_number, payee, gl_account, description, amount, requested_by, status, released_bank, released_ref_no, released_at, created_at)
VALUES
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'RFP-2026-0201', 'Metrica Calibration Services', '6300 - Professional & Calibration Fees', 'Yearly calibration of pipettes and cold room sensors', 27500.00, 'Hannah Brooks', 'DISBURSED_PAID', 'First Islands Commercial Bank (FICB)', 'FICB-TRF-22061', '2026-12-01 00:00:00+00', '2026-11-26 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'RFP-2026-0208', 'ColdRoute Express Logistics', '6100 - Freight & Delivery', 'Cold-chain express shipping for hospital orders', 16400.00, 'Hannah Brooks', 'APPROVED_BOARD', NULL, NULL, NULL, '2026-12-08 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFP-2026-0211', 'Tarsis Office Supply', '6400 - Office Supplies', 'Printer toner and delivery receipt forms', 8750.00, 'Claire Bennett', 'APPROVED', NULL, NULL, NULL, '2026-12-11 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'RFP-2026-0215', 'Philippine Grid Power Utility', '6200 - Utilities Expense', 'Climate-control power bill for Central Depot', 38900.00, 'Hannah Brooks', 'PENDING_GM', NULL, NULL, NULL, '2026-12-15 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'RFP-2026-0219', 'Kelvara Refrigeration Services', '6500 - Maintenance & Repairs', 'Replace the compressor in cold room 2, North Hub', 186000.00, 'Claire Bennett', 'PENDING_BOARD', NULL, NULL, NULL, '2026-12-18 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFP-2026-0222', 'Lumivia Courier Partners', '6100 - Freight & Delivery', 'Courier charges already billed on RFP-2026-0208', 9300.00, 'Claire Bennett', 'REJECTED', NULL, NULL, NULL, '2026-12-20 00:00:00+00')
ON CONFLICT (rfp_number) DO NOTHING;

-- QuickBooks export queue
INSERT INTO qbo_queue_items (id, doc_type, doc_number, entity_name, amount, qbo_ref_id, sync_status, last_attempt, error_message)
VALUES
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Customer Payment Collection', 'CHK-NMSB-11874', 'Westbrook Pathology & Reference Lab', 58600.00, 'DEMO-PMT-11874', 'SYNCED', '2026-12-10 08:20:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Customer Payment Collection', 'CHK-FICB-40812', 'St. Claire General Hospital', 35000.00, 'Awaiting Manual Export', 'QUEUED', '2026-12-16 08:45:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Sales Invoice', 'INV-8410', 'St. Claire General Hospital', 22400.00, 'DEMO-INV-8410', 'SYNCED', '2026-11-12 06:30:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'Sales Invoice', 'INV-8437', 'Harborview Diagnostic Laboratory', 63400.00, 'Awaiting Manual Export', 'ERROR', '2026-12-02 07:05:00+00', 'The client name does not match the QuickBooks customer record.'),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'Sales Invoice', 'INV-8461', 'Pinecrest Community Medical Center', 137400.00, 'Awaiting Manual Export', 'QUEUED', '2026-12-18 05:40:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'Vendor Bill', 'PO-2026-1233 / MER-VI-9931', 'Meridian Labware & Buffers Inc.', 576000.00, 'DEMO-BILL-9931', 'SYNCED', '2026-12-29 07:10:00+00', '')
ON CONFLICT (id) DO NOTHING;

-- Audit log
INSERT INTO audit_logs (id, timestamp, user_email, action, created_at)
VALUES
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', '2026-12-29T07:10:00Z', 'Hannah Brooks', 'Marked vendor bill MER-VI-9931 as exported to QuickBooks', '2026-12-29 07:10:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', '2026-12-29T06:42:00Z', 'Hannah Brooks', 'Verified the 3-way match for MER-VI-9931 against PO-2026-1233', '2026-12-29 06:42:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', '2026-12-28T03:15:00Z', 'Claire Bennett', 'Recorded vendor invoice MER-VI-9931 for PO-2026-1233', '2026-12-28 03:15:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', '2026-12-28T01:50:00Z', 'Marcus Sullivan', 'Received 320 bottles of ACC-HEMA-309 for PO-2026-1233', '2026-12-28 01:50:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', '2026-12-22T08:30:00Z', 'Rachel Morgan', 'Approved PO-2026-1229 and passed it to the Board', '2026-12-22 08:30:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', '2026-12-22T02:05:00Z', 'Ethan Carter', 'Created RFQ-2026-0146 for Pinecrest Community Medical Center', '2026-12-22 02:05:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', '2026-12-21T06:20:00Z', 'Ethan Carter', 'Submitted quotation QTN-2026-0538 for approval', '2026-12-21 06:20:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', '2026-12-21T05:55:00Z', 'Claire Bennett', 'Allocated check CHK-FICB-40877 to INV-8402', '2026-12-21 05:55:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', '2026-12-21T01:40:00Z', 'Rachel Morgan', 'Rejected payment request RFP-2026-0222: already billed on RFP-2026-0208', '2026-12-21 01:40:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', '2026-12-19T03:25:00Z', 'Daniel Foster', 'Created PO-2026-1219 as a shortage exception', '2026-12-19 03:25:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-12-18T07:45:00Z', 'Lauren Mitchell', 'Reviewed and approved quotation QTN-2026-0531', '2026-12-18 07:45:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '2026-12-18T02:30:00Z', 'Claire Bennett', 'Recorded vendor invoice KIN-VI-2408 for PO-2026-1204', '2026-12-18 02:30:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2026-12-16T08:45:00Z', 'Hannah Brooks', 'Allocated check CHK-FICB-40812 to INV-8392', '2026-12-16 08:45:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '2026-12-15T06:10:00Z', 'Marcus Sullivan', 'Received 350 trays of ACC-VACU-701 for PO-2026-1198', '2026-12-15 06:10:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', '2026-12-09T05:35:00Z', 'Nathan Reed', 'Recorded client acceptance of QTN-2026-0497, client order CPO-2026-431', '2026-12-09 05:35:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', '2026-12-08T04:00:00Z', 'Rachel Morgan', 'Rejected quotation QTN-2026-0509: margin below 30%', '2026-12-08 04:00:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', '2026-12-01T03:20:00Z', 'Hannah Brooks', 'Released RFP-2026-0201 through First Islands Commercial Bank (FICB)', '2026-12-01 03:20:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', '2026-11-12T01:15:00Z', 'Arthur Pendelton', 'Changed the access of Nathan Reed to Sales', '2026-11-12 01:15:00+00')
ON CONFLICT (id) DO NOTHING;
