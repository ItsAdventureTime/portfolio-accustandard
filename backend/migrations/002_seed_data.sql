-- Generated from src/lib/demoData.ts by `npm run seed:sql`. Do not edit by hand.
-- Fictional sample data only: no real company, person, address, or amount.

-- Locations
INSERT INTO locations (id, code, name, address, is_active)
VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'PH-NORTH', 'North Distribution Hub (Philippines)', 'Philippines', true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'PH-CENTRAL', 'Central Cold-Chain Depot (Philippines)', 'Philippines', true)
ON CONFLICT DO NOTHING;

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
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ACC-CHRO-905', '480995550905', 'HbA1c Ion-Exchange Chromatography Column', 'Equipment', 'Units', 'Class 3 (Short-Expiry / Special)', true, true, true, 2, 48600.00, 28000.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ACC-IMMU-546', '480995550546', 'Dengue NS1, IgG and IgM Combo Rapid Test, 10 per box', 'Reagent', 'Boxes', 'Class 1 (Fast-Moving)', true, true, false, 80, 3200.00, 2100.00),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'ACC-IMMU-558', '480995550558', 'HBsAg Rapid Test Cassettes, 50 per box', 'Reagent', 'Boxes', 'Class 1 (Fast-Moving)', true, true, false, 40, 2250.00, 1300.00)
ON CONFLICT DO NOTHING;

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
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'LOT-2026-N1', '2027-12-31 00:00:00+00', 'CHR-26-0071', 4, 2),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'LOT-2026-P4', '2027-12-15 00:00:00+00', NULL, 130, 35),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'LOT-2026-P1', '2027-04-30 00:00:00+00', NULL, 48, 0),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'LOT-2026-Q3', '2028-04-30 00:00:00+00', NULL, 75, 15)
ON CONFLICT DO NOTHING;

-- Replenishment plan
INSERT INTO replenishment_items (id, sku, description, item_class, available_stock, reserved_stock, open_customer_demand, critical_level, proposed_order_qty, lead_time_days, supplier, linked_customer_po, status)
VALUES
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'ACC-CULT-101', 'Blood Culture Calibration Control Kit, 24 vials', 'Class 1 (Fast-Moving)', 40, 5, 30, 50, 60, 14, 'Habagat Biosciences Corp.', 'N/A', 'REORDER_RECOMMENDED'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'ACC-HEMA-315', 'Hematology Tri-Level Control, 6 x 3 mL', 'Class 2 (Controlled)', 12, 6, 16, 20, 30, 21, 'Laon Labware Trading Inc.', 'N/A', 'REORDER_RECOMMENDED'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'ACC-CHEM-204', 'Clinical Chemistry Metabolic Panel Kit', 'Class 2 (Controlled)', 145, 35, 95, 80, 50, 21, 'Talahema Instruments Inc.', 'N/A', 'FORECAST_REVIEW'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'ACC-MICR-830', 'Blood Agar Plates, 10 per pack', 'Class 3 (Short-Expiry / Special)', 24, 10, 40, 40, 60, 7, 'Linaw Clinical Supplies Inc.', 'CPO-2026-418', 'PO_LINKED_READY'),
  ('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'ACC-CHRO-905', 'HbA1c Ion-Exchange Chromatography Column', 'Class 3 (Short-Expiry / Special)', 2, 2, 5, 2, 5, 30, 'Agham-Suri Analytical Systems Inc.', 'CPO-2026-410', 'PO_LINKED_READY')
ON CONFLICT DO NOTHING;

-- Requests for quotation
INSERT INTO rfq_items (id, rfq_no, received_date, customer_name, requested_by, facility_ownership, institutional_character, setup_type, rtu_census_attachment_name, census_per_day, lis_connectivity, existing_machine, existing_supplier, expected_contract_months, special_request, remarks, marketing_roi_status, proposed_selling_price, landed_cost_per_unit, expected_margin_pct, current_stage)
VALUES
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'RFQ-2026-0115', '2026-10-26', 'Santa Amihan Medical Center', 'Paolo Peñaflor', 'Private', 'Level 3 general hospital', 'Reagent tie-up, new analyzer', 'Santa_Amihan_3_Month_Test_Census.pdf', 210, true, 'Talahema TH-580', 'Talahema Instruments Inc.', 36, 'Two-way connection to the hospital laboratory system', 'The client wants the column installed in January, after the holiday leave of its staff.', 'ROI_COMPLETED', 48600.00, 28350.00, 41.67, 'CONVERTED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'RFQ-2026-0122', '2026-11-12', 'Luntiang Pook Community Hospital', 'Rodel Macaraeg', 'Private', 'Level 1 general hospital', 'Reagent supply', 'Luntiang_Pook_3_Month_Test_Census.pdf', 140, false, 'CellTrack CT-240', 'Laon Labware Trading Inc.', 24, 'Monthly deliveries on the first working day', 'The client accepted the quotation on Dec 9.', 'ROI_COMPLETED', 137400.00, 79200.00, 42.36, 'CONVERTED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFQ-2026-0126', '2026-11-17', 'Munting Sibol Rural Health Unit', 'Rodel Macaraeg', 'Government', 'Rural health unit', 'Consumables supply', '', 65, false, '', 'Linaw Clinical Supplies Inc.', 12, 'Weekly delivery of fresh plates to the municipal health office', 'Closed after the General Manager rejected the margin.', 'ROI_COMPLETED', 23200.00, 16800.00, 27.59, 'CLOSED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'RFQ-2026-0129', '2026-11-19', 'Tanglaw-Buhay Diagnostic Laboratory', 'Paolo Peñaflor', 'Private', 'Free-standing clinical laboratory', 'Upgrade', '', 115, false, 'CellTrack CT-240', 'Linaw Clinical Supplies Inc.', 12, 'One year of preventive maintenance', 'The client still has to send the 3-month test census.', 'PENDING_ROI', 74250.00, 44200.00, 40.47, 'DRAFT'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'RFQ-2026-0134', '2026-12-03', 'Lakandiwa Pathology & Reference Laboratory', 'Rodel Macaraeg', 'Private', 'Reference clinical laboratory', 'Reagent supply', 'Lakandiwa_3_Month_Test_Census.pdf', 180, true, 'Immunara IX-90', 'Agham-Suri Analytical Systems Inc.', 24, 'Keep one lot number for each quarter', 'The quotation is with the General Manager.', 'ROI_COMPLETED', 106800.00, 67200.00, 37.08, 'CONVERTED'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFQ-2026-0146', '2026-12-22', 'Luntiang Pook Community Hospital', 'Paolo Peñaflor', 'Private', 'Level 1 general hospital', 'Upgrade', 'Luntiang_Pook_Hematology_Census.pdf', 155, true, 'CellTrack CT-240', 'Laon Labware Trading Inc.', 36, 'Training for the day and night shift medical technologists', 'The client wants results within 30 minutes.', 'PENDING_ROI', 192000.00, 108000.00, 43.75, 'PENDING_MARKETING_ROI'),
  ('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'RFQ-2026-0148', '2026-12-23', 'Bagong Silahis District Hospital', 'Rodel Macaraeg', 'Government', 'Level 2 general hospital', 'Consumables supply', 'Bagong_Silahis_3_Month_Test_Census.pdf', 170, false, '', 'Habagat Biosciences Corp.', 12, 'Quarterly deliveries of dengue and hepatitis B rapid tests', 'The hospital needs the stock before the rainy season starts in June.', 'PENDING_ROI', 218000.00, 139000.00, 36.24, 'PENDING_MARKETING_ROI')
ON CONFLICT DO NOTHING;

-- Approvals
INSERT INTO approval_logs (id, qrn, doc_type, maker, reviewer_status, gm_status, board_status, total_amount, created_at)
VALUES
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'QTN-2026-0418', 'Sales Quotation', 'Paolo Peñaflor', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 48600.00, '2026-11-10 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'PO-2026-1204', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 168000.00, '2026-12-04 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFP-2026-0208', 'Request for Payment', 'Liezl Dimaculangan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 16400.00, '2026-12-07 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'PO-2026-1219', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'PENDING', 'PENDING', 495000.00, '2026-12-19 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'PO-2026-1233', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'APPROVED', 'APPROVED', 576000.00, '2026-12-23 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFP-2026-0215', 'Request for Payment', 'Liezl Dimaculangan', 'APPROVED', 'PENDING', 'NOT_REQUIRED', 38900.00, '2026-12-15 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'QTN-2026-0497', 'Sales Quotation', 'Rodel Macaraeg', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 137400.00, '2026-12-02 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'QTN-2026-0509', 'Sales Quotation', 'Rodel Macaraeg', 'APPROVED', 'REJECTED', 'NOT_REQUIRED', 23200.00, '2026-12-07 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'QTN-2026-0531', 'Sales Quotation', 'Rodel Macaraeg', 'APPROVED', 'PENDING', 'NOT_REQUIRED', 106800.00, '2026-12-17 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', 'QTN-2026-0538', 'Sales Quotation', 'Paolo Peñaflor', 'PENDING', 'PENDING', 'NOT_REQUIRED', 156500.00, '2026-12-21 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'PO-2026-1187', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 72500.00, '2026-11-20 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'PO-2026-1192', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'REJECTED', 'NOT_REQUIRED', 456000.00, '2026-11-24 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'PO-2026-1198', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 252000.00, '2026-11-27 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'PO-2026-1211', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 92000.00, '2026-12-10 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'PO-2026-1226', 'Purchase Order', 'Noel Catacutan', 'PENDING', 'PENDING', 'NOT_REQUIRED', 330000.00, '2026-12-21 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'PO-2026-1229', 'Purchase Order', 'Noel Catacutan', 'APPROVED', 'APPROVED', 'PENDING', 504000.00, '2026-12-22 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', 'RFP-2026-0201', 'Request for Payment', 'Liezl Dimaculangan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 27500.00, '2026-11-26 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', 'RFP-2026-0211', 'Request for Payment', 'Jocelyn Pangan', 'APPROVED', 'APPROVED', 'NOT_REQUIRED', 8750.00, '2026-12-11 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a19', 'RFP-2026-0219', 'Request for Payment', 'Jocelyn Pangan', 'APPROVED', 'APPROVED', 'PENDING', 186000.00, '2026-12-18 00:00:00+00'),
  ('f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a20', 'RFP-2026-0222', 'Request for Payment', 'Jocelyn Pangan', 'APPROVED', 'REJECTED', 'NOT_REQUIRED', 9300.00, '2026-12-19 00:00:00+00')
ON CONFLICT DO NOTHING;

-- Statements of account
INSERT INTO statement_of_accounts (id, soa_number, client_name, client_address, terms, salesperson, total_current_balance, amount_due, not_yet_due, prepared_by)
VALUES
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'SOA-2026-0301', 'Santa Amihan Medical Center', 'Philippines', '30 days', 'Paolo Peñaflor', 48750.00, 29250.00, 19500.00, 'Liezl Dimaculangan'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'SOA-2026-0302', 'Tanglaw-Buhay Diagnostic Laboratory', 'Philippines', '30 days', 'Paolo Peñaflor', 84650.00, 21250.00, 63400.00, 'Liezl Dimaculangan'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'SOA-2026-0303', 'Luntiang Pook Community Hospital', 'Philippines', '30 days', 'Rodel Macaraeg', 166300.00, 28900.00, 137400.00, 'Liezl Dimaculangan'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'SOA-2026-0304', 'Lakandiwa Pathology & Reference Laboratory', 'Philippines', '30 days', 'Rodel Macaraeg', 63550.00, 0.00, 63550.00, 'Jocelyn Pangan'),
  ('71eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'SOA-2026-0305', 'Bagong Silahis District Hospital', 'Philippines', '30 days', 'Rodel Macaraeg', 54500.00, 0.00, 54500.00, 'Jocelyn Pangan')
ON CONFLICT DO NOTHING;

-- Statement invoices
INSERT INTO soa_items (id, soa_id, sales_invoice_no, dr_no, si_date, due_date, age_days, invoice_amount, amount_paid, invoice_balance, running_balance)
VALUES
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8392', 'DR-7284', '2026-10-20 00:00:00+00', '2026-11-19 00:00:00+00', 72, 35000.00, 35000.00, 0.00, 0.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8410', 'DR-7302', '2026-11-12 00:00:00+00', '2026-12-12 00:00:00+00', 49, 22400.00, 0.00, 22400.00, 22400.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8429', 'DR-7318', '2026-11-26 00:00:00+00', '2026-12-26 00:00:00+00', 35, 6850.00, 0.00, 6850.00, 29250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'INV-8455', 'DR-7341', '2026-12-15 00:00:00+00', '2027-01-14 00:00:00+00', 16, 19500.00, 0.00, 19500.00, 48750.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'INV-8402', 'DR-7293', '2026-10-30 00:00:00+00', '2026-11-29 00:00:00+00', 62, 41250.00, 20000.00, 21250.00, 21250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'INV-8437', 'DR-7325', '2026-12-02 00:00:00+00', '2027-01-01 00:00:00+00', 29, 63400.00, 0.00, 63400.00, 84650.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'INV-8421', 'DR-7311', '2026-11-20 00:00:00+00', '2026-12-20 00:00:00+00', 41, 28900.00, 0.00, 28900.00, 28900.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'INV-8461', 'DR-7346', '2026-12-18 00:00:00+00', '2027-01-17 00:00:00+00', 13, 137400.00, 0.00, 137400.00, 166300.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'INV-8388', 'DR-7279', '2026-10-14 00:00:00+00', '2026-11-13 00:00:00+00', 78, 58600.00, 58600.00, 0.00, 0.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'INV-8444', 'DR-7332', '2026-12-09 00:00:00+00', '2027-01-08 00:00:00+00', 22, 45250.00, 0.00, 45250.00, 45250.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'INV-8466', 'DR-7351', '2026-12-22 00:00:00+00', '2027-01-21 00:00:00+00', 9, 18300.00, 0.00, 18300.00, 63550.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'INV-8397', 'DR-7288', '2026-10-26 00:00:00+00', '2026-11-25 00:00:00+00', 66, 64000.00, 64000.00, 0.00, 0.00),
  ('81eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '71eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'INV-8449', 'DR-7336', '2026-12-11 00:00:00+00', '2027-01-10 00:00:00+00', 20, 54500.00, 0.00, 54500.00, 54500.00)
ON CONFLICT DO NOTHING;

-- Collected checks
INSERT INTO collection_payments (id, check_no, bank, amount, allocated_total, unapplied_credit, created_at)
VALUES
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'CHK-FICB-40812', 'First Islands Commercial Bank (FICB)', 35000.00, 35000.00, 0.00, '2026-12-16 00:00:00+00'),
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'CHK-FICB-40877', 'First Islands Commercial Bank (FICB)', 20000.00, 20000.00, 0.00, '2026-12-21 00:00:00+00'),
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'CHK-NMSB-11874', 'Northern Mutual Savings Bank (NMSB)', 58600.00, 58600.00, 0.00, '2026-12-10 00:00:00+00'),
  ('15eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'CHK-NMSB-11921', 'Northern Mutual Savings Bank (NMSB)', 64000.00, 64000.00, 0.00, '2026-12-14 00:00:00+00')
ON CONFLICT DO NOTHING;

-- Purchase orders
INSERT INTO purchase_orders (id, po_number, vendor_name, sku, item_description, item_class, linked_customer_po, po_qty, rr_qty_received, invoice_ref, total_amount, is_shortage_exception, shortage_reason, status, created_at)
VALUES
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'PO-2026-1187', 'Laon Labware Trading Inc.', 'ACC-CHEM-218', 'Liver Function Reagent Set, 4 x 50 mL', 'Class 2 (Controlled)', 'N/A', 50, 50, 'Awaiting Receipt', 72500.00, false, NULL, 'AWAITING_VENDOR_INVOICE', '2026-11-20 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'PO-2026-1192', 'Linaw Clinical Supplies Inc.', 'ACC-URIN-412', '11-Parameter Urinalysis Test Strips, 100 per canister', 'Class 1 (Fast-Moving)', 'N/A', 1200, 0, 'Awaiting Receipt', 456000.00, false, NULL, 'REJECTED', '2026-11-24 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'PO-2026-1198', 'Linaw Clinical Supplies Inc.', 'ACC-VACU-701', 'EDTA Blood Collection Tubes, 3 mL, 100 per tray', 'Class 1 (Fast-Moving)', 'N/A', 600, 350, 'Awaiting Receipt', 252000.00, false, NULL, 'PARTIALLY_RECEIVED', '2026-11-27 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'PO-2026-1204', 'Habagat Biosciences Corp.', 'ACC-CULT-101', 'Blood Culture Calibration Control Kit, 24 vials', 'Class 1 (Fast-Moving)', 'N/A', 336, 336, 'HAB-VI-2408', 168000.00, false, NULL, 'AWAITING_VENDOR_INVOICE', '2026-12-04 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'PO-2026-1211', 'Laon Labware Trading Inc.', 'ACC-COAG-610', 'Prothrombin Time Reagent, 10 x 4 mL', 'Class 2 (Controlled)', 'N/A', 40, 0, 'Awaiting Receipt', 92000.00, false, NULL, 'APPROVED', '2026-12-10 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'PO-2026-1219', 'Talahema Instruments Inc.', 'ACC-CHEM-204', 'Clinical Chemistry Metabolic Panel Kit', 'Class 2 (Controlled)', 'N/A', 450, 0, 'Awaiting Receipt', 495000.00, true, 'Holiday port congestion delayed the last shipment', 'PENDING_GM', '2026-12-19 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', 'PO-2026-1226', 'Habagat Biosciences Corp.', 'ACC-IMMU-520', 'Troponin I Rapid Test Cassettes, 25 per box', 'Class 1 (Fast-Moving)', 'N/A', 200, 0, 'Awaiting Receipt', 330000.00, false, NULL, 'PENDING_ACCOUNTING', '2026-12-21 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', 'PO-2026-1229', 'Agham-Suri Analytical Systems Inc.', 'ACC-IMMU-533', 'TSH Immunoassay Reagent Pack, 100 tests', 'Class 2 (Controlled)', 'N/A', 90, 0, 'Awaiting Receipt', 504000.00, false, NULL, 'PENDING_BOARD', '2026-12-22 00:00:00+00'),
  ('91eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', 'PO-2026-1233', 'Laon Labware Trading Inc.', 'ACC-HEMA-309', '5-Part Hematology Lyse Reagent, 5 L', 'Class 1 (Fast-Moving)', 'N/A', 320, 320, 'LAO-VI-9931', 576000.00, false, NULL, 'VERIFIED_3WAY', '2026-12-23 00:00:00+00')
ON CONFLICT DO NOTHING;

-- Payment requests
INSERT INTO payment_requests (id, rfp_number, payee, gl_account, description, amount, requested_by, status, released_bank, released_ref_no, released_at, created_at)
VALUES
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'RFP-2026-0201', 'Sukat-Tama Calibration Services', '6300 - Professional & Calibration Fees', 'Yearly calibration of pipettes and cold room sensors', 27500.00, 'Liezl Dimaculangan', 'DISBURSED_PAID', 'First Islands Commercial Bank (FICB)', 'FICB-TRF-22061', '2026-12-01 00:00:00+00', '2026-11-26 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'RFP-2026-0208', 'Lamig Express Cold-Chain Logistics', '6100 - Freight & Delivery', 'Cold-chain trucking and ferry freight for hospital orders', 16400.00, 'Liezl Dimaculangan', 'APPROVED', NULL, NULL, NULL, '2026-12-07 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'RFP-2026-0211', 'Papel at Tinta Office Supply', '6400 - Office Supplies', 'Printer toner and pre-printed delivery receipts', 8750.00, 'Jocelyn Pangan', 'APPROVED', NULL, NULL, NULL, '2026-12-11 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'RFP-2026-0215', 'Liwanag Power Distribution Utility', '6200 - Utilities Expense', 'November power bill for the cold rooms at Central Depot', 38900.00, 'Liezl Dimaculangan', 'PENDING_GM', NULL, NULL, NULL, '2026-12-15 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'RFP-2026-0219', 'Niyebe Refrigeration Services', '6500 - Maintenance & Repairs', 'Replace the compressor in cold room 2, North Hub', 186000.00, 'Jocelyn Pangan', 'PENDING_BOARD', NULL, NULL, NULL, '2026-12-18 00:00:00+00'),
  ('a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'RFP-2026-0222', 'Bilis-Hatid Courier Services', '6100 - Freight & Delivery', 'Courier charges already billed on RFP-2026-0208', 9300.00, 'Jocelyn Pangan', 'REJECTED', NULL, NULL, NULL, '2026-12-19 00:00:00+00')
ON CONFLICT DO NOTHING;

-- QuickBooks export queue
INSERT INTO qbo_queue_items (id, doc_type, doc_number, entity_name, amount, qbo_ref_id, sync_status, last_attempt, error_message)
VALUES
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Customer Payment Collection', 'CHK-NMSB-11874', 'Lakandiwa Pathology & Reference Laboratory', 58600.00, 'DEMO-PMT-11874', 'SYNCED', '2026-12-10 08:20:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Customer Payment Collection', 'CHK-FICB-40812', 'Santa Amihan Medical Center', 35000.00, 'Awaiting Manual Export', 'QUEUED', '2026-12-16 08:45:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Sales Invoice', 'INV-8410', 'Santa Amihan Medical Center', 22400.00, 'DEMO-INV-8410', 'SYNCED', '2026-11-12 06:30:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'Sales Invoice', 'INV-8437', 'Tanglaw-Buhay Diagnostic Laboratory', 63400.00, 'Awaiting Manual Export', 'ERROR', '2026-12-02 07:05:00+00', 'The client name does not match the QuickBooks customer record.'),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'Sales Invoice', 'INV-8461', 'Luntiang Pook Community Hospital', 137400.00, 'Awaiting Manual Export', 'QUEUED', '2026-12-18 05:40:00+00', ''),
  ('b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', 'Vendor Bill', 'PO-2026-1233 / LAO-VI-9931', 'Laon Labware Trading Inc.', 576000.00, 'DEMO-BILL-9931', 'SYNCED', '2026-12-29 07:10:00+00', '')
ON CONFLICT DO NOTHING;

-- Audit log
INSERT INTO audit_logs (id, timestamp, user_email, action, created_at)
VALUES
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', '2026-12-29T07:10:00Z', 'Liezl Dimaculangan', 'Marked vendor bill LAO-VI-9931 as exported to QuickBooks', '2026-12-29 07:10:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', '2026-12-29T06:42:00Z', 'Liezl Dimaculangan', 'Verified the 3-way match for LAO-VI-9931 against PO-2026-1233', '2026-12-29 06:42:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', '2026-12-28T03:15:00Z', 'Jocelyn Pangan', 'Recorded vendor invoice LAO-VI-9931 for PO-2026-1233', '2026-12-28 03:15:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', '2026-12-28T01:50:00Z', 'Danilo Batungbakal', 'Received 320 bottles of ACC-HEMA-309 for PO-2026-1233', '2026-12-28 01:50:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', '2026-12-23T02:40:00Z', 'Rodel Macaraeg', 'Created RFQ-2026-0148 for Bagong Silahis District Hospital', '2026-12-23 02:40:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a06', '2026-12-22T08:30:00Z', 'Corazon Abelarde', 'Approved PO-2026-1229 and passed it to the Board', '2026-12-22 08:30:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a07', '2026-12-22T02:05:00Z', 'Paolo Peñaflor', 'Created RFQ-2026-0146 for Luntiang Pook Community Hospital', '2026-12-22 02:05:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a08', '2026-12-21T06:20:00Z', 'Paolo Peñaflor', 'Submitted quotation QTN-2026-0538 for approval', '2026-12-21 06:20:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a09', '2026-12-21T05:55:00Z', 'Jocelyn Pangan', 'Allocated check CHK-FICB-40877 to INV-8402', '2026-12-21 05:55:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a10', '2026-12-21T01:40:00Z', 'Corazon Abelarde', 'Rejected payment request RFP-2026-0222: already billed on RFP-2026-0208', '2026-12-21 01:40:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-12-19T03:25:00Z', 'Noel Catacutan', 'Created PO-2026-1219 as a shortage exception', '2026-12-19 03:25:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '2026-12-18T07:45:00Z', 'Katrina Evangelista', 'Reviewed and approved quotation QTN-2026-0531', '2026-12-18 07:45:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2026-12-18T02:30:00Z', 'Jocelyn Pangan', 'Recorded vendor invoice HAB-VI-2408 for PO-2026-1204', '2026-12-18 02:30:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '2026-12-16T08:45:00Z', 'Liezl Dimaculangan', 'Allocated check CHK-FICB-40812 to INV-8392', '2026-12-16 08:45:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', '2026-12-15T06:10:00Z', 'Danilo Batungbakal', 'Received 350 trays of ACC-VACU-701 for PO-2026-1198', '2026-12-15 06:10:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', '2026-12-14T03:55:00Z', 'Jocelyn Pangan', 'Allocated check CHK-NMSB-11921 to INV-8397', '2026-12-14 03:55:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', '2026-12-09T05:35:00Z', 'Rodel Macaraeg', 'Recorded client acceptance of QTN-2026-0497, client order CPO-2026-431', '2026-12-09 05:35:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', '2026-12-09T04:00:00Z', 'Corazon Abelarde', 'Rejected quotation QTN-2026-0509: margin below 30%', '2026-12-09 04:00:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a19', '2026-12-01T03:20:00Z', 'Liezl Dimaculangan', 'Released RFP-2026-0201 through First Islands Commercial Bank (FICB)', '2026-12-01 03:20:00+00'),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a20', '2026-11-12T01:15:00Z', 'Teodoro Manansala', 'Changed the access of Rodel Macaraeg to Sales', '2026-11-12 01:15:00+00')
ON CONFLICT DO NOTHING;
