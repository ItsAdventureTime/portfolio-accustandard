// Writes the PostgreSQL seed files from src/lib/demoData.ts.
// Run with `npm run seed:sql`. `npm run seed:check` fails when the files are out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import * as demo from '../src/lib/demoData.ts';

const uuid = (prefix, index) =>
  `${prefix}eebc99-9c0b-4ef8-bb6d-6bb9bd380a${String(index + 1).padStart(2, '0')}`;
const LOCATION_IDS = { [demo.NORTH_HUB]: uuid('a0', 10), [demo.CENTRAL_DEPOT]: uuid('a0', 21) };

const raw = (sql) => ({ sql });
const stamp = (value) => (value ? `${String(value).slice(0, 10)} ${String(value).slice(11, 19) || '00:00:00'}+00` : null);
const money = (value) => raw(Number(value).toFixed(2));
const literal = (value) => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'object' && 'sql' in value) return value.sql;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return `'${String(value).replaceAll("'", "''")}'`;
};

// Keep each row on one line: db_test.go checks that the last value of a row is its created_at.
const insert = (title, table, columns, rows, conflict) =>
  [
    `-- ${title}`,
    `INSERT INTO ${table} (${columns.join(', ')})`,
    'VALUES',
    rows.map((row) => `  (${row.map(literal).join(', ')})`).join(',\n'),
    `ON CONFLICT (${conflict}) DO NOTHING;`,
    '',
  ].join('\n');

const itemIndex = new Map(demo.DEMO_ITEMS.map((item, index) => [item.sku, index]));

const HEADER = [
  '-- Generated from src/lib/demoData.ts by `npm run seed:sql`. Do not edit by hand.',
  '-- Fictional sample data only: no real company, person, address, or amount.',
  '',
].join('\n');

const coreSeed = [
  HEADER,
  insert('Locations', 'locations', ['id', 'code', 'name', 'address', 'is_active'], [
    [LOCATION_IDS[demo.NORTH_HUB], 'PH-NORTH', 'North Distribution Hub (Philippines)', 'Philippines', true],
    [LOCATION_IDS[demo.CENTRAL_DEPOT], 'PH-CENTRAL', 'Central Cold-Chain Depot (Philippines)', 'Philippines', true],
  ], 'code'),
  insert('Items', 'items', ['id', 'sku', 'barcode', 'description', 'category', 'unit', 'item_class', 'is_batch_tracked', 'is_expiry_tracked', 'is_serial_tracked', 'reorder_level', 'standard_price', 'cost_price'],
    demo.DEMO_ITEMS.map((item, index) => [uuid('b1', index), item.sku, item.barcode, item.description, item.category, item.unit, item.itemClass, true, true, Boolean(item.serialTracked), item.reorderLevel, money(item.price), money(item.cost)]), 'sku'),
  insert('Stock lots', 'inventory_stocks', ['id', 'location_id', 'item_id', 'batch_number', 'expiry_date', 'serial_number', 'qty_on_hand', 'qty_reserved'],
    demo.DEMO_STOCK.map((lot, index) => [uuid('c1', index), LOCATION_IDS[lot.location], uuid('b1', itemIndex.get(lot.sku)), lot.lotNumber, stamp(lot.expiryDate), lot.serialNumber ?? null, lot.onHand, lot.reserved]), 'id'),
  insert('Replenishment plan', 'replenishment_items', ['id', 'sku', 'description', 'item_class', 'available_stock', 'reserved_stock', 'open_customer_demand', 'critical_level', 'proposed_order_qty', 'lead_time_days', 'supplier', 'linked_customer_po', 'status'],
    demo.DEFAULT_REPLENISHMENT_PLANNER.map((row, index) => [uuid('d1', index), row.sku, row.description, row.itemClass, row.availableStock, row.reservedStock, row.openCustomerDemand, row.criticalLevel, row.proposedOrderQty, row.leadTimeDays, row.supplier, row.linkedCustomerPO, row.status]), 'sku'),
  insert('Requests for quotation', 'rfq_items', ['id', 'rfq_no', 'received_date', 'customer_name', 'requested_by', 'facility_ownership', 'institutional_character', 'setup_type', 'rtu_census_attachment_name', 'census_per_day', 'lis_connectivity', 'existing_machine', 'existing_supplier', 'expected_contract_months', 'special_request', 'remarks', 'marketing_roi_status', 'proposed_selling_price', 'landed_cost_per_unit', 'expected_margin_pct', 'current_stage'],
    demo.DEFAULT_RFQS.map((rfq, index) => [uuid('e1', index), rfq.rfqNo, rfq.receivedDate, rfq.customerName, rfq.requestedBy, rfq.facilityOwnership, rfq.institutionalCharacter, rfq.setupType, rfq.rtuCensusAttachmentName, rfq.censusPerDay, rfq.lisConnectivity, rfq.existingMachine, rfq.existingSupplier, rfq.expectedContractMonths, rfq.specialRequest, rfq.remarks, rfq.marketingRoiStatus, money(rfq.proposedSellingPrice), money(rfq.landedCostPerUnit), money(rfq.expectedMarginPct), rfq.currentStage]), 'rfq_no'),
  insert('Approvals', 'approval_logs', ['id', 'qrn', 'doc_type', 'maker', 'reviewer_status', 'gm_status', 'board_status', 'total_amount', 'created_at'],
    demo.DEFAULT_APPROVALS.map((row, index) => [uuid('f1', index), row.qrn, row.type, row.maker, row.reviewerStatus, row.gmStatus, row.boardStatus, money(row.totalAmount), stamp(row.createdAt)]), 'id'),
  insert('Statements of account', 'statement_of_accounts', ['id', 'soa_number', 'client_name', 'client_address', 'terms', 'salesperson', 'total_current_balance', 'amount_due', 'not_yet_due', 'prepared_by'],
    demo.DEMO_STATEMENTS.map((statement, index) => {
      const balance = statement.invoices.reduce((sum, invoice) => sum + invoice.amount - invoice.paid, 0);
      const due = statement.invoices.reduce(
        (sum, invoice) => (demo.addDays(invoice.date, statement.termsDays) <= '2026-12-31' ? sum + invoice.amount - invoice.paid : sum),
        0,
      );
      return [uuid('71', index), statement.soaNumber, statement.clientName, 'Philippines', `${statement.termsDays} days`, statement.salesperson, money(balance), money(due), money(balance - due), statement.preparedBy];
    }), 'soa_number'),
  insert('Statement invoices', 'soa_items', ['id', 'soa_id', 'sales_invoice_no', 'dr_no', 'si_date', 'due_date', 'age_days', 'invoice_amount', 'amount_paid', 'invoice_balance', 'running_balance'],
    demo.DEFAULT_SOA_ROWS.map((row, index) => [
      uuid('81', index),
      uuid('71', demo.DEMO_STATEMENTS.findIndex((statement) => statement.soaNumber === row.soaNumber)),
      row.salesInvoiceNo, row.drNo, stamp(row.siDate), stamp(row.dueDate),
      Math.round((Date.parse('2026-12-31') - Date.parse(row.siDate)) / 86_400_000),
      money(row.invoiceAmount), money(row.amountPaid), money(row.invoiceBalance), money(row.runningBalance),
    ]), 'id'),
  insert('Collected checks', 'collection_payments', ['id', 'check_no', 'bank', 'amount', 'allocated_total', 'unapplied_credit', 'created_at'],
    demo.DEMO_COLLECTIONS.map((row, index) => [uuid('15', index), row.checkNo, row.bank, money(row.amount), money(row.amount), money(0), stamp(row.date)]), 'check_no'),
  insert('Purchase orders', 'purchase_orders', ['id', 'po_number', 'vendor_name', 'sku', 'item_description', 'item_class', 'linked_customer_po', 'po_qty', 'rr_qty_received', 'invoice_ref', 'total_amount', 'is_shortage_exception', 'shortage_reason', 'status', 'created_at'],
    demo.DEFAULT_PO_LIST.map((po, index) => [uuid('91', index), po.poNumber, po.vendorName, po.sku, po.itemDescription, po.itemClass, po.linkedCustomerPO, po.poQty, po.rrQtyReceived, po.invoiceRef, money(po.totalAmount), po.isShortageException, po.shortageReason, po.status, stamp(po.createdAt)]), 'po_number'),
  insert('Payment requests', 'payment_requests', ['id', 'rfp_number', 'payee', 'gl_account', 'description', 'amount', 'requested_by', 'status', 'released_bank', 'released_ref_no', 'released_at', 'created_at'],
    demo.DEFAULT_RFP_LIST.map((rfp, index) => [uuid('a1', index), rfp.rfpNo, rfp.payee, rfp.glAccount, rfp.description, money(rfp.amount), rfp.requestedBy, rfp.status, rfp.releasedBank, rfp.releasedRefNo, stamp(rfp.releasedAt), stamp(rfp.createdAt)]), 'rfp_number'),
  insert('QuickBooks export queue', 'qbo_queue_items', ['id', 'doc_type', 'doc_number', 'entity_name', 'amount', 'qbo_ref_id', 'sync_status', 'last_attempt', 'error_message'],
    demo.DEFAULT_QBO_QUEUE.map((row, index) => [uuid('b2', index), row.docType, row.docNumber, row.entityName, money(row.amount), row.qboRefId, row.syncStatus, stamp(row.lastAttempt), row.errorMessage]), 'id'),
  insert('Audit log', 'audit_logs', ['id', 'timestamp', 'user_email', 'action', 'created_at'],
    demo.DEFAULT_AUDIT_LOGS.map((row, index) => [uuid('c2', index), row.time, row.user, row.action, stamp(row.time)]), 'id'),
].join('\n');

const salesSeed = [
  HEADER,
  insert('Quotations', 'quotations', ['id', 'qrn', 'rfq_no', 'roi_id', 'quotation_date', 'client_name', 'client_facility', 'client_address', 'item_description', 'packaging', 'unit_price', 'quantity', 'total_price', 'status', 'client_approval_evidence', 'client_approval_date', 'client_po_reference', 'is_fulfillment_allowed', 'items_json', 'created_at'],
    demo.DEFAULT_QUOTATIONS.map((quote, index) => [uuid('12', index), quote.qrn, quote.rfqNo, null, quote.quotationDate, quote.clientName, quote.clientFacility, quote.clientAddress, quote.itemDescription, quote.packaging, money(quote.unitPrice), quote.quantity, money(quote.totalPrice), quote.status, quote.clientApprovalEvidence, quote.clientApprovalDate, quote.clientPoReference, quote.isFulfillmentAllowed, JSON.stringify(quote.items), stamp(quote.quotationDate)]), 'qrn'),
  insert('Vendor invoices', 'vendor_invoices', ['id', 'invoice_number', 'po_number', 'vendor_name', 'invoice_date', 'total_amount', 'tax_amount', 'invoiced_qty', 'unit_price', 'attachment_name', 'remarks', 'match_status', 'matched_at', 'created_at'],
    demo.DEFAULT_VENDOR_INVOICES.map((invoice, index) => [uuid('14', index), invoice.invoiceNumber, invoice.poNumber, invoice.vendorName, invoice.invoiceDate, money(invoice.totalAmount), money(0), invoice.invoicedQty, money(invoice.unitPrice), invoice.attachmentUrl, '', invoice.matchStatus, stamp(invoice.matchedAt), stamp(invoice.invoiceDate)]), 'invoice_number'),
].join('\n');

const targets = [
  ['../backend/migrations/002_seed_data.sql', coreSeed],
  ['../backend/migrations/006_inc02_seed_data.sql', salesSeed],
];

let outdated = 0;
for (const [path, content] of targets) {
  const url = new URL(path, import.meta.url);
  if (process.argv.includes('--check')) {
    if (readFileSync(url, 'utf8') !== content) {
      outdated += 1;
      console.error(`${path} does not match src/lib/demoData.ts. Run npm run seed:sql.`);
    }
  } else {
    writeFileSync(url, content);
    console.log(`Wrote ${path}`);
  }
}
process.exitCode = outdated ? 1 : 0;
