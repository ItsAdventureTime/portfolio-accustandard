-- Canonical synthetic seed rows for quotations and vendor invoices.
-- Uses only the synthetic entities and amounts from the data bible.

INSERT INTO quotations (
  id, qrn, rfq_no, roi_id, quotation_date, client_name, client_facility,
  client_address, item_description, packaging, unit_price, quantity, total_price,
  status, client_approval_evidence, client_approval_date, client_po_reference,
  is_fulfillment_allowed, items_json
)
VALUES
  (
    '12eebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
    'QTN-2026-0418',
    'RFQ-2026-0115',
    NULL,
    'April 18, 2026',
    'Dr. Evelyn Harper',
    'St. Claire General Hospital',
    'Main Hospital Campus, Philippines',
    'Blood Culture Calibration Control Kit, 24 vials',
    '1 Kit',
    48600.00,
    1,
    48600.00,
    'AWAITING_CLIENT_APPROVAL',
    NULL,
    NULL,
    NULL,
    false,
    '[{"id":"quote-item-1","description":"Blood Culture Calibration Control Kit, 24 vials","packaging":"1 Kit","unitPrice":48600}]'
  ),
  (
    '12eebc99-9c0b-4ef8-bb6d-6bb9bd380a02',
    'QTN-2026-0522',
    'RFQ-2026-0129',
    NULL,
    'May 22, 2026',
    'Dr. Benjamin Cole',
    'Harborview Diagnostic Laboratory',
    'Outpatient Clinical Wing, Philippines',
    'Clinical Chemistry Metabolic Panel Kit',
    '1 Box',
    74250.00,
    1,
    74250.00,
    'DRAFT',
    NULL,
    NULL,
    NULL,
    false,
    '[{"id":"quote-item-2","description":"Clinical Chemistry Metabolic Panel Kit","packaging":"1 Box","unitPrice":74250}]'
  )
ON CONFLICT (qrn) DO NOTHING;

INSERT INTO vendor_invoices (
  id, invoice_number, po_number, vendor_name, invoice_date, total_amount,
  tax_amount, invoiced_qty, unit_price, attachment_name, remarks, match_status,
  matched_at
)
VALUES
  (
    '14eebc99-9c0b-4ef8-bb6d-6bb9bd380a01',
    'KIN-VI-2408',
    'PO-2026-1204',
    'Kinetix BioReagents Corp.',
    '2026-07-28',
    168000.00,
    0.00,
    336,
    500.00,
    'Kinetix_BioReagents_Vendor_Invoice_2408.pdf',
    '',
    'PENDING',
    NULL
  ),
  (
    '14eebc99-9c0b-4ef8-bb6d-6bb9bd380a02',
    'MER-VI-9931',
    'PO-2026-1233',
    'Meridian Labware & Buffers Inc.',
    '2026-08-12',
    576000.00,
    0.00,
    320,
    1800.00,
    'Meridian_Labware_Vendor_Invoice_9931.pdf',
    '',
    'VERIFIED_3WAY',
    '2026-08-12 00:00:00+00'
  )
ON CONFLICT (invoice_number) DO NOTHING;
