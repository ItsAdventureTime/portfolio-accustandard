// Fictional sample data for the demo. This is the only source: the offline screens read it
// directly, and `npm run seed:sql` writes the PostgreSQL seed files from it.
// Every company, person, account, and amount below is invented.

const CLASS_1 = 'Class 1 (Fast-Moving)';
const CLASS_2 = 'Class 2 (Controlled)';
const CLASS_3 = 'Class 3 (Short-Expiry / Special)';

export const NORTH_HUB = 'North Hub (PH)';
export const CENTRAL_DEPOT = 'Central Depot (PH)';

export const COMPANY = {
  name: 'AccuStandard Medical & Diagnostic Supply Corp.',
  country: 'Philippines',
} as const;

export interface DemoItem {
  sku: string;
  barcode: string;
  description: string;
  category: string;
  unit: string;
  itemClass: string;
  reorderLevel: number;
  price: number;
  cost: number;
  serialTracked?: boolean;
}

export const DEMO_ITEMS: DemoItem[] = [
  { sku: 'ACC-CULT-101', barcode: '480995550101', description: 'Blood Culture Calibration Control Kit, 24 vials', category: 'Supplies', unit: 'Kits', itemClass: CLASS_1, reorderLevel: 50, price: 950, cost: 500 },
  { sku: 'ACC-CHEM-204', barcode: '480995550204', description: 'Clinical Chemistry Metabolic Panel Kit', category: 'Reagent', unit: 'Boxes', itemClass: CLASS_2, reorderLevel: 80, price: 1850, cost: 1100 },
  { sku: 'ACC-CHEM-218', barcode: '480995550218', description: 'Liver Function Reagent Set, 4 x 50 mL', category: 'Reagent', unit: 'Boxes', itemClass: CLASS_2, reorderLevel: 30, price: 2430, cost: 1450 },
  { sku: 'ACC-HEMA-309', barcode: '480995550309', description: '5-Part Hematology Lyse Reagent, 5 L', category: 'Reagent', unit: 'Bottles', itemClass: CLASS_1, reorderLevel: 100, price: 3200, cost: 1800 },
  { sku: 'ACC-HEMA-315', barcode: '480995550315', description: 'Hematology Tri-Level Control, 6 x 3 mL', category: 'Reagent', unit: 'Boxes', itemClass: CLASS_2, reorderLevel: 20, price: 6900, cost: 4200 },
  { sku: 'ACC-URIN-412', barcode: '480995550412', description: '11-Parameter Urinalysis Test Strips, 100 per canister', category: 'Supplies', unit: 'Canisters', itemClass: CLASS_1, reorderLevel: 40, price: 650, cost: 380 },
  { sku: 'ACC-IMMU-520', barcode: '480995550520', description: 'Troponin I Rapid Test Cassettes, 25 per box', category: 'Reagent', unit: 'Boxes', itemClass: CLASS_1, reorderLevel: 60, price: 2950, cost: 1650 },
  { sku: 'ACC-IMMU-533', barcode: '480995550533', description: 'TSH Immunoassay Reagent Pack, 100 tests', category: 'Reagent', unit: 'Packs', itemClass: CLASS_2, reorderLevel: 15, price: 8900, cost: 5600 },
  { sku: 'ACC-COAG-610', barcode: '480995550610', description: 'Prothrombin Time Reagent, 10 x 4 mL', category: 'Reagent', unit: 'Boxes', itemClass: CLASS_2, reorderLevel: 25, price: 3850, cost: 2300 },
  { sku: 'ACC-VACU-701', barcode: '480995550701', description: 'EDTA Blood Collection Tubes, 3 mL, 100 per tray', category: 'Supplies', unit: 'Trays', itemClass: CLASS_1, reorderLevel: 150, price: 690, cost: 420 },
  { sku: 'ACC-MICR-830', barcode: '480995550830', description: 'Blood Agar Plates, 10 per pack', category: 'Supplies', unit: 'Packs', itemClass: CLASS_3, reorderLevel: 40, price: 290, cost: 210 },
  { sku: 'ACC-CHRO-905', barcode: '480995550905', description: 'HbA1c Ion-Exchange Chromatography Column', category: 'Equipment', unit: 'Units', itemClass: CLASS_3, reorderLevel: 2, price: 48600, cost: 28000, serialTracked: true },
];

const itemBySku = (sku: string): DemoItem => {
  const item = DEMO_ITEMS.find((entry) => entry.sku === sku);
  if (!item) throw new Error(`Sample data uses an unknown SKU: ${sku}`);
  return item;
};

interface StockLot {
  sku: string;
  location: string;
  lotNumber: string;
  serialNumber?: string;
  expiryDate: string;
  onHand: number;
  reserved: number;
}

export const DEMO_STOCK: StockLot[] = [
  { sku: 'ACC-CULT-101', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-A9', expiryDate: '2027-11-30', onHand: 45, reserved: 5 },
  { sku: 'ACC-CHEM-204', location: NORTH_HUB, lotNumber: 'LOT-2026-B2', expiryDate: '2027-02-15', onHand: 120, reserved: 20 },
  { sku: 'ACC-CHEM-204', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-B7', expiryDate: '2027-10-31', onHand: 60, reserved: 15 },
  { sku: 'ACC-CHEM-218', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-E3', expiryDate: '2027-08-31', onHand: 64, reserved: 12 },
  { sku: 'ACC-HEMA-309', location: NORTH_HUB, lotNumber: 'LOT-2026-C8', expiryDate: '2028-03-20', onHand: 200, reserved: 10 },
  { sku: 'ACC-HEMA-315', location: NORTH_HUB, lotNumber: 'LOT-2026-F1', expiryDate: '2027-03-20', onHand: 18, reserved: 6 },
  { sku: 'ACC-URIN-412', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-D4', expiryDate: '2027-06-10', onHand: 85, reserved: 0 },
  { sku: 'ACC-IMMU-520', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-G5', expiryDate: '2028-01-31', onHand: 140, reserved: 40 },
  { sku: 'ACC-IMMU-520', location: NORTH_HUB, lotNumber: 'LOT-2026-G2', expiryDate: '2027-01-25', onHand: 22, reserved: 0 },
  { sku: 'ACC-IMMU-533', location: NORTH_HUB, lotNumber: 'LOT-2026-H4', expiryDate: '2027-09-30', onHand: 30, reserved: 12 },
  { sku: 'ACC-COAG-610', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-J2', expiryDate: '2027-05-31', onHand: 41, reserved: 10 },
  { sku: 'ACC-VACU-701', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-K6', expiryDate: '2028-06-30', onHand: 420, reserved: 120 },
  { sku: 'ACC-VACU-701', location: NORTH_HUB, lotNumber: 'LOT-2026-K3', expiryDate: '2028-02-28', onHand: 160, reserved: 0 },
  { sku: 'ACC-MICR-830', location: CENTRAL_DEPOT, lotNumber: 'LOT-2026-M9', expiryDate: '2027-01-16', onHand: 34, reserved: 10 },
  { sku: 'ACC-CHRO-905', location: NORTH_HUB, lotNumber: 'LOT-2026-N1', serialNumber: 'CHR-26-0071', expiryDate: '2027-12-31', onHand: 4, reserved: 2 },
];

export const DEFAULT_INVENTORY = DEMO_STOCK.map((lot, index) => {
  const item = itemBySku(lot.sku);
  return {
    id: `inv-${index + 1}`,
    sku: lot.sku,
    barcode: item.barcode,
    description: item.description,
    itemClass: item.itemClass,
    location: lot.location,
    lotNumber: lot.lotNumber,
    serialNumber: lot.serialNumber ?? '',
    expiryDate: lot.expiryDate,
    onHand: lot.onHand,
    reserved: lot.reserved,
    available: lot.onHand - lot.reserved,
    unit: item.unit,
    reorderLevel: item.reorderLevel,
    wmaCost: item.cost,
    unitPrice: item.price,
    status: 'NORMAL',
  };
});

const replenish = (
  id: string,
  sku: string,
  openCustomerDemand: number,
  proposedOrderQty: number,
  leadTimeDays: number,
  supplier: string,
  status: string,
  linkedCustomerPO = 'N/A',
) => {
  const item = itemBySku(sku);
  const lots = DEMO_STOCK.filter((lot) => lot.sku === sku);
  const reservedStock = lots.reduce((sum, lot) => sum + lot.reserved, 0);
  return {
    id,
    sku,
    description: item.description,
    itemClass: item.itemClass,
    availableStock: lots.reduce((sum, lot) => sum + lot.onHand, 0) - reservedStock,
    reservedStock,
    openCustomerDemand,
    criticalLevel: item.reorderLevel,
    proposedOrderQty,
    leadTimeDays,
    supplier,
    linkedCustomerPO,
    status,
  };
};

export const DEFAULT_REPLENISHMENT_PLANNER = [
  replenish('rep-1', 'ACC-CULT-101', 30, 60, 14, 'Kinetix BioReagents Corp.', 'REORDER_RECOMMENDED'),
  replenish('rep-2', 'ACC-HEMA-315', 16, 30, 21, 'Meridian Labware & Buffers Inc.', 'REORDER_RECOMMENDED'),
  replenish('rep-3', 'ACC-CHEM-204', 95, 50, 21, 'HemaCore Instruments Ltd.', 'FORECAST_REVIEW'),
  replenish('rep-4', 'ACC-MICR-830', 40, 60, 7, 'ClearDrop Clinical Supplies', 'PO_LINKED_READY', 'CPO-2026-418'),
  replenish('rep-5', 'ACC-CHRO-905', 5, 5, 30, 'Chromatek Analytical Systems', 'PO_LINKED_READY', 'CPO-2026-410'),
];

export const DEFAULT_RFQS = [
  {
    id: 'rfq-1', rfqNo: 'RFQ-2026-0115', receivedDate: '2026-10-26', customerName: 'St. Claire General Hospital', requestedBy: 'Ethan Carter',
    facilityOwnership: 'Private', institutionalCharacter: 'Tertiary hospital', setupType: 'New installation',
    rtuCensusAttachmentName: 'St_Claire_3_Month_Test_Census.pdf', censusPerDay: 210, lisConnectivity: true,
    existingMachine: 'HemaCore HC-580', existingSupplier: 'HemaCore Instruments Ltd.', expectedContractMonths: 36,
    specialRequest: 'Two-way connection to the hospital laboratory system', remarks: 'The client wants the column installed in January.',
    marketingRoiStatus: 'ROI_COMPLETED', proposedSellingPrice: 48600, landedCostPerUnit: 28350, expectedMarginPct: 41.67, currentStage: 'CONVERTED',
  },
  {
    id: 'rfq-2', rfqNo: 'RFQ-2026-0122', receivedDate: '2026-11-12', customerName: 'Pinecrest Community Medical Center', requestedBy: 'Nathan Reed',
    facilityOwnership: 'Private', institutionalCharacter: 'Community hospital', setupType: 'Reagent supply',
    rtuCensusAttachmentName: 'Pinecrest_3_Month_Test_Census.pdf', censusPerDay: 140, lisConnectivity: false,
    existingMachine: 'CellTrack CT-240', existingSupplier: 'Meridian Labware & Buffers Inc.', expectedContractMonths: 24,
    specialRequest: 'Monthly deliveries on the first working day', remarks: 'The client accepted the quotation on Dec 9.',
    marketingRoiStatus: 'ROI_COMPLETED', proposedSellingPrice: 137400, landedCostPerUnit: 79200, expectedMarginPct: 42.36, currentStage: 'CONVERTED',
  },
  {
    id: 'rfq-3', rfqNo: 'RFQ-2026-0126', receivedDate: '2026-11-17', customerName: 'Millbrook Community Health Center', requestedBy: 'Nathan Reed',
    facilityOwnership: 'Government', institutionalCharacter: 'Health center', setupType: 'Consumables supply',
    rtuCensusAttachmentName: '', censusPerDay: 65, lisConnectivity: false,
    existingMachine: '', existingSupplier: 'ClearDrop Clinical Supplies', expectedContractMonths: 12,
    specialRequest: 'Weekly delivery of fresh plates', remarks: 'Closed after the General Manager rejected the margin.',
    marketingRoiStatus: 'ROI_COMPLETED', proposedSellingPrice: 23200, landedCostPerUnit: 16800, expectedMarginPct: 27.59, currentStage: 'CLOSED',
  },
  {
    id: 'rfq-4', rfqNo: 'RFQ-2026-0129', receivedDate: '2026-11-19', customerName: 'Harborview Diagnostic Laboratory', requestedBy: 'Ethan Carter',
    facilityOwnership: 'Private', institutionalCharacter: 'Diagnostic laboratory', setupType: 'Upgrade',
    rtuCensusAttachmentName: '', censusPerDay: 115, lisConnectivity: false,
    existingMachine: 'CellTrack CT-240', existingSupplier: 'ClearDrop Clinical Supplies', expectedContractMonths: 12,
    specialRequest: 'One year of preventive maintenance', remarks: 'The client still has to send the 3-month test census.',
    marketingRoiStatus: 'PENDING_ROI', proposedSellingPrice: 74250, landedCostPerUnit: 44200, expectedMarginPct: 40.47, currentStage: 'DRAFT',
  },
  {
    id: 'rfq-5', rfqNo: 'RFQ-2026-0134', receivedDate: '2026-12-03', customerName: 'Westbrook Pathology & Reference Lab', requestedBy: 'Nathan Reed',
    facilityOwnership: 'Private', institutionalCharacter: 'Reference laboratory', setupType: 'Reagent supply',
    rtuCensusAttachmentName: 'Westbrook_3_Month_Test_Census.pdf', censusPerDay: 180, lisConnectivity: true,
    existingMachine: 'Immunara IX-90', existingSupplier: 'Chromatek Analytical Systems', expectedContractMonths: 24,
    specialRequest: 'Keep one lot number for each quarter', remarks: 'The quotation is with the General Manager.',
    marketingRoiStatus: 'ROI_COMPLETED', proposedSellingPrice: 106800, landedCostPerUnit: 67200, expectedMarginPct: 37.08, currentStage: 'CONVERTED',
  },
  {
    id: 'rfq-6', rfqNo: 'RFQ-2026-0146', receivedDate: '2026-12-22', customerName: 'Pinecrest Community Medical Center', requestedBy: 'Ethan Carter',
    facilityOwnership: 'Private', institutionalCharacter: 'Community hospital', setupType: 'Upgrade',
    rtuCensusAttachmentName: 'Pinecrest_Hematology_Census.pdf', censusPerDay: 155, lisConnectivity: true,
    existingMachine: 'CellTrack CT-240', existingSupplier: 'Meridian Labware & Buffers Inc.', expectedContractMonths: 36,
    specialRequest: 'Training for two shifts', remarks: 'The client wants results within 30 minutes.',
    marketingRoiStatus: 'PENDING_ROI', proposedSellingPrice: 192000, landedCostPerUnit: 108000, expectedMarginPct: 43.75, currentStage: 'PENDING_MARKETING_ROI',
  },
];

interface QuoteLineSeed {
  sku: string;
  quantity: number;
}

const quotation = (
  id: string,
  base: {
    qrn: string;
    rfqNo: string;
    quotationDate: string;
    clientName: string;
    clientFacility: string;
    status: string;
    clientApprovalEvidence?: string;
    clientApprovalDate?: string;
    clientPoReference?: string;
  },
  lines: QuoteLineSeed[],
) => {
  const items = lines.map((line, index) => {
    const item = itemBySku(line.sku);
    const unit = line.quantity === 1 ? item.unit.replace(/(x)es$/, '$1').replace(/s$/, '') : item.unit;
    return {
      id: `${id}-item-${index + 1}`,
      description: item.description,
      packaging: `${line.quantity} ${unit.toLowerCase()}`,
      quantity: line.quantity,
      unitPrice: item.price,
    };
  });
  const totalPrice = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return {
    id,
    ...base,
    clientAddress: 'Philippines',
    itemDescription: items[0].description,
    packaging: items[0].packaging,
    unitPrice: items[0].unitPrice,
    quantity: items[0].quantity,
    totalPrice,
    clientApprovalEvidence: base.clientApprovalEvidence ?? null,
    clientApprovalDate: base.clientApprovalDate ?? null,
    clientPoReference: base.clientPoReference ?? null,
    isFulfillmentAllowed: base.status === 'CLIENT_APPROVED',
    items,
  };
};

export const DEFAULT_QUOTATIONS = [
  quotation('quote-1', { qrn: 'QTN-2026-0418', rfqNo: 'RFQ-2026-0115', quotationDate: '2026-11-10', clientName: 'Dr. Evelyn Harper', clientFacility: 'St. Claire General Hospital', status: 'AWAITING_CLIENT_APPROVAL' }, [{ sku: 'ACC-CHRO-905', quantity: 1 }]),
  quotation('quote-2', { qrn: 'QTN-2026-0497', rfqNo: 'RFQ-2026-0122', quotationDate: '2026-12-02', clientName: 'Dr. Amelia Rowan', clientFacility: 'Pinecrest Community Medical Center', status: 'CLIENT_APPROVED', clientApprovalEvidence: 'QTN-2026-0497_signed.pdf', clientApprovalDate: '2026-12-09', clientPoReference: 'CPO-2026-431' }, [{ sku: 'ACC-HEMA-309', quantity: 30 }, { sku: 'ACC-HEMA-315', quantity: 6 }]),
  quotation('quote-3', { qrn: 'QTN-2026-0509', rfqNo: 'RFQ-2026-0126', quotationDate: '2026-12-07', clientName: 'Grace Lindholm', clientFacility: 'Millbrook Community Health Center', status: 'REJECTED' }, [{ sku: 'ACC-MICR-830', quantity: 80 }]),
  quotation('quote-4', { qrn: 'QTN-2026-0522', rfqNo: 'RFQ-2026-0129', quotationDate: '2026-12-14', clientName: 'Dr. Benjamin Cole', clientFacility: 'Harborview Diagnostic Laboratory', status: 'DRAFT' }, [{ sku: 'ACC-CHEM-204', quantity: 27 }, { sku: 'ACC-CHEM-218', quantity: 10 }]),
  quotation('quote-5', { qrn: 'QTN-2026-0531', rfqNo: 'RFQ-2026-0134', quotationDate: '2026-12-17', clientName: 'Dr. Samuel Whitcombe', clientFacility: 'Westbrook Pathology & Reference Lab', status: 'PENDING_APPROVAL' }, [{ sku: 'ACC-IMMU-533', quantity: 12 }]),
  quotation('quote-6', { qrn: 'QTN-2026-0538', rfqNo: '', quotationDate: '2026-12-21', clientName: 'Dr. Evelyn Harper', clientFacility: 'St. Claire General Hospital', status: 'PENDING_APPROVAL' }, [{ sku: 'ACC-IMMU-520', quantity: 40 }, { sku: 'ACC-COAG-610', quantity: 10 }]),
];

const purchaseOrder = (
  id: string,
  base: {
    poNumber: string;
    vendorName: string;
    sku: string;
    orderDate: string;
    poQty: number;
    rrQtyReceived: number;
    invoiceRef: string;
    status: string;
    shortageReason?: string;
  },
) => {
  const item = itemBySku(base.sku);
  return {
    id,
    poNumber: base.poNumber,
    vendorName: base.vendorName,
    itemDescription: item.description,
    sku: base.sku,
    itemClass: item.itemClass,
    poQty: base.poQty,
    rrQtyReceived: base.rrQtyReceived,
    orderDate: base.orderDate,
    createdAt: `${base.orderDate}T00:00:00Z`,
    invoiceRef: base.invoiceRef,
    totalAmount: base.poQty * item.cost,
    linkedCustomerPO: 'N/A',
    isShortageException: Boolean(base.shortageReason),
    shortageReason: base.shortageReason ?? null,
    status: base.status,
    ownerRole: 'Daniel Foster',
  };
};

export const DEFAULT_PO_LIST = [
  purchaseOrder('po-1', { poNumber: 'PO-2026-1187', vendorName: 'Meridian Labware & Buffers Inc.', sku: 'ACC-CHEM-218', orderDate: '2026-11-20', poQty: 50, rrQtyReceived: 50, invoiceRef: 'Awaiting Receipt', status: 'AWAITING_VENDOR_INVOICE' }),
  purchaseOrder('po-2', { poNumber: 'PO-2026-1192', vendorName: 'ClearDrop Clinical Supplies', sku: 'ACC-URIN-412', orderDate: '2026-11-24', poQty: 1200, rrQtyReceived: 0, invoiceRef: 'Awaiting Receipt', status: 'REJECTED' }),
  purchaseOrder('po-3', { poNumber: 'PO-2026-1198', vendorName: 'ClearDrop Clinical Supplies', sku: 'ACC-VACU-701', orderDate: '2026-11-27', poQty: 600, rrQtyReceived: 350, invoiceRef: 'Awaiting Receipt', status: 'PARTIALLY_RECEIVED' }),
  purchaseOrder('po-4', { poNumber: 'PO-2026-1204', vendorName: 'Kinetix BioReagents Corp.', sku: 'ACC-CULT-101', orderDate: '2026-12-04', poQty: 336, rrQtyReceived: 336, invoiceRef: 'KIN-VI-2408', status: 'AWAITING_VENDOR_INVOICE' }),
  purchaseOrder('po-5', { poNumber: 'PO-2026-1211', vendorName: 'Meridian Labware & Buffers Inc.', sku: 'ACC-COAG-610', orderDate: '2026-12-10', poQty: 40, rrQtyReceived: 0, invoiceRef: 'Awaiting Receipt', status: 'APPROVED' }),
  purchaseOrder('po-6', { poNumber: 'PO-2026-1219', vendorName: 'HemaCore Instruments Ltd.', sku: 'ACC-CHEM-204', orderDate: '2026-12-19', poQty: 450, rrQtyReceived: 0, invoiceRef: 'Awaiting Receipt', status: 'PENDING_GM', shortageReason: 'Demand spike at Central Depot' }),
  purchaseOrder('po-7', { poNumber: 'PO-2026-1226', vendorName: 'Kinetix BioReagents Corp.', sku: 'ACC-IMMU-520', orderDate: '2026-12-21', poQty: 200, rrQtyReceived: 0, invoiceRef: 'Awaiting Receipt', status: 'PENDING_ACCOUNTING' }),
  purchaseOrder('po-8', { poNumber: 'PO-2026-1229', vendorName: 'Chromatek Analytical Systems', sku: 'ACC-IMMU-533', orderDate: '2026-12-22', poQty: 90, rrQtyReceived: 0, invoiceRef: 'Awaiting Receipt', status: 'PENDING_BOARD' }),
  purchaseOrder('po-9', { poNumber: 'PO-2026-1233', vendorName: 'Meridian Labware & Buffers Inc.', sku: 'ACC-HEMA-309', orderDate: '2026-12-23', poQty: 320, rrQtyReceived: 320, invoiceRef: 'MER-VI-9931', status: 'VERIFIED_3WAY' }),
];

export const DEFAULT_VENDOR_INVOICES = [
  { id: 'vi-1', invoiceNumber: 'KIN-VI-2408', poNumber: 'PO-2026-1204', vendorName: 'Kinetix BioReagents Corp.', invoiceDate: '2026-12-18', totalAmount: 168000, invoicedQty: 336, unitPrice: 500, attachmentUrl: 'Kinetix_Invoice_2408.pdf', matchStatus: 'PENDING', matchedAt: null as string | null },
  { id: 'vi-2', invoiceNumber: 'MER-VI-9931', poNumber: 'PO-2026-1233', vendorName: 'Meridian Labware & Buffers Inc.', invoiceDate: '2026-12-28', totalAmount: 576000, invoicedQty: 320, unitPrice: 1800, attachmentUrl: 'Meridian_Invoice_9931.pdf', matchStatus: 'VERIFIED_3WAY', matchedAt: '2026-12-29' },
];

export const DEFAULT_RFP_LIST = [
  { id: 'rfp-1', rfpNo: 'RFP-2026-0201', payee: 'Metrica Calibration Services', glAccount: '6300 - Professional & Calibration Fees', description: 'Yearly calibration of pipettes and cold room sensors', amount: 27500, requestedBy: 'Hannah Brooks', createdAt: '2026-11-26T00:00:00Z', status: 'DISBURSED_PAID', releasedBank: 'First Islands Commercial Bank (FICB)', releasedRefNo: 'FICB-TRF-22061', releasedAt: '2026-12-01T00:00:00Z' },
  { id: 'rfp-2', rfpNo: 'RFP-2026-0208', payee: 'ColdRoute Express Logistics', glAccount: '6100 - Freight & Delivery', description: 'Cold-chain express shipping for hospital orders', amount: 16400, requestedBy: 'Hannah Brooks', createdAt: '2026-12-08T00:00:00Z', status: 'APPROVED_BOARD', releasedBank: null, releasedRefNo: null, releasedAt: null },
  { id: 'rfp-3', rfpNo: 'RFP-2026-0211', payee: 'Tarsis Office Supply', glAccount: '6400 - Office Supplies', description: 'Printer toner and delivery receipt forms', amount: 8750, requestedBy: 'Claire Bennett', createdAt: '2026-12-11T00:00:00Z', status: 'APPROVED', releasedBank: null, releasedRefNo: null, releasedAt: null },
  { id: 'rfp-4', rfpNo: 'RFP-2026-0215', payee: 'Philippine Grid Power Utility', glAccount: '6200 - Utilities Expense', description: 'Climate-control power bill for Central Depot', amount: 38900, requestedBy: 'Hannah Brooks', createdAt: '2026-12-15T00:00:00Z', status: 'PENDING_GM', releasedBank: null, releasedRefNo: null, releasedAt: null },
  { id: 'rfp-5', rfpNo: 'RFP-2026-0219', payee: 'Kelvara Refrigeration Services', glAccount: '6500 - Maintenance & Repairs', description: 'Replace the compressor in cold room 2, North Hub', amount: 186000, requestedBy: 'Claire Bennett', createdAt: '2026-12-18T00:00:00Z', status: 'PENDING_BOARD', releasedBank: null, releasedRefNo: null, releasedAt: null },
  { id: 'rfp-6', rfpNo: 'RFP-2026-0222', payee: 'Lumivia Courier Partners', glAccount: '6100 - Freight & Delivery', description: 'Courier charges already billed on RFP-2026-0208', amount: 9300, requestedBy: 'Claire Bennett', createdAt: '2026-12-20T00:00:00Z', status: 'REJECTED', releasedBank: null, releasedRefNo: null, releasedAt: null },
];

const approval = (
  id: string,
  type: 'Sales Quotation' | 'Purchase Order' | 'Request for Payment',
  qrn: string,
  maker: string,
  stages: [reviewer: string, gm: string, board: string],
) => {
  const source =
    type === 'Purchase Order'
      ? DEFAULT_PO_LIST.find((po) => po.poNumber === qrn)
      : type === 'Request for Payment'
        ? DEFAULT_RFP_LIST.find((rfp) => rfp.rfpNo === qrn)
        : DEFAULT_QUOTATIONS.find((quote) => quote.qrn === qrn);
  if (!source) throw new Error(`Sample data approves an unknown document: ${qrn}`);
  const totalAmount =
    'totalAmount' in source ? source.totalAmount : 'amount' in source ? source.amount : source.totalPrice;
  const createdAt = 'createdAt' in source ? source.createdAt : `${source.quotationDate}T00:00:00Z`;
  return {
    id,
    qrn,
    type: type as string,
    maker,
    reviewerStatus: stages[0],
    gmStatus: stages[1],
    boardStatus: stages[2],
    totalAmount,
    createdAt,
  };
};

export const DEFAULT_APPROVALS = [
  approval('app-1', 'Sales Quotation', 'QTN-2026-0418', 'Ethan Carter', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-2', 'Purchase Order', 'PO-2026-1204', 'Daniel Foster', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-3', 'Request for Payment', 'RFP-2026-0208', 'Hannah Brooks', ['APPROVED', 'APPROVED', 'APPROVED']),
  approval('app-4', 'Purchase Order', 'PO-2026-1219', 'Daniel Foster', ['APPROVED', 'PENDING', 'PENDING']),
  approval('app-5', 'Purchase Order', 'PO-2026-1233', 'Daniel Foster', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-6', 'Request for Payment', 'RFP-2026-0215', 'Hannah Brooks', ['APPROVED', 'PENDING', 'NOT_REQUIRED']),
  approval('app-7', 'Sales Quotation', 'QTN-2026-0497', 'Nathan Reed', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-8', 'Sales Quotation', 'QTN-2026-0509', 'Nathan Reed', ['APPROVED', 'REJECTED', 'NOT_REQUIRED']),
  approval('app-9', 'Sales Quotation', 'QTN-2026-0531', 'Nathan Reed', ['APPROVED', 'PENDING', 'NOT_REQUIRED']),
  approval('app-10', 'Sales Quotation', 'QTN-2026-0538', 'Ethan Carter', ['PENDING', 'PENDING', 'NOT_REQUIRED']),
  approval('app-11', 'Purchase Order', 'PO-2026-1187', 'Daniel Foster', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-12', 'Purchase Order', 'PO-2026-1192', 'Daniel Foster', ['APPROVED', 'REJECTED', 'NOT_REQUIRED']),
  approval('app-13', 'Purchase Order', 'PO-2026-1198', 'Daniel Foster', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-14', 'Purchase Order', 'PO-2026-1211', 'Daniel Foster', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-15', 'Purchase Order', 'PO-2026-1226', 'Daniel Foster', ['PENDING', 'PENDING', 'NOT_REQUIRED']),
  approval('app-16', 'Purchase Order', 'PO-2026-1229', 'Daniel Foster', ['APPROVED', 'APPROVED', 'PENDING']),
  approval('app-17', 'Request for Payment', 'RFP-2026-0201', 'Hannah Brooks', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-18', 'Request for Payment', 'RFP-2026-0211', 'Claire Bennett', ['APPROVED', 'APPROVED', 'NOT_REQUIRED']),
  approval('app-19', 'Request for Payment', 'RFP-2026-0219', 'Claire Bennett', ['APPROVED', 'APPROVED', 'PENDING']),
  approval('app-20', 'Request for Payment', 'RFP-2026-0222', 'Claire Bennett', ['APPROVED', 'REJECTED', 'NOT_REQUIRED']),
];

export interface StatementSeed {
  soaNumber: string;
  clientName: string;
  termsDays: number;
  salesperson: string;
  preparedBy: string;
  invoices: Array<{ no: string; dr: string; date: string; amount: number; paid: number }>;
}

export const DEMO_STATEMENTS: StatementSeed[] = [
  {
    soaNumber: 'SOA-2026-0301', clientName: 'St. Claire General Hospital', termsDays: 30, salesperson: 'Ethan Carter', preparedBy: 'Hannah Brooks',
    invoices: [
      { no: 'INV-8392', dr: 'DR-7284', date: '2026-10-20', amount: 35000, paid: 35000 },
      { no: 'INV-8410', dr: 'DR-7302', date: '2026-11-12', amount: 22400, paid: 0 },
      { no: 'INV-8429', dr: 'DR-7318', date: '2026-11-26', amount: 6850, paid: 0 },
      { no: 'INV-8455', dr: 'DR-7341', date: '2026-12-15', amount: 19500, paid: 0 },
    ],
  },
  {
    soaNumber: 'SOA-2026-0302', clientName: 'Harborview Diagnostic Laboratory', termsDays: 45, salesperson: 'Ethan Carter', preparedBy: 'Hannah Brooks',
    invoices: [
      { no: 'INV-8402', dr: 'DR-7293', date: '2026-10-30', amount: 41250, paid: 20000 },
      { no: 'INV-8437', dr: 'DR-7325', date: '2026-12-02', amount: 63400, paid: 0 },
    ],
  },
  {
    soaNumber: 'SOA-2026-0303', clientName: 'Pinecrest Community Medical Center', termsDays: 30, salesperson: 'Nathan Reed', preparedBy: 'Hannah Brooks',
    invoices: [
      { no: 'INV-8421', dr: 'DR-7311', date: '2026-11-20', amount: 28900, paid: 0 },
      { no: 'INV-8461', dr: 'DR-7346', date: '2026-12-18', amount: 137400, paid: 0 },
    ],
  },
  {
    soaNumber: 'SOA-2026-0304', clientName: 'Westbrook Pathology & Reference Lab', termsDays: 60, salesperson: 'Nathan Reed', preparedBy: 'Claire Bennett',
    invoices: [
      { no: 'INV-8388', dr: 'DR-7279', date: '2026-10-14', amount: 58600, paid: 58600 },
      { no: 'INV-8444', dr: 'DR-7332', date: '2026-12-08', amount: 45250, paid: 0 },
      { no: 'INV-8466', dr: 'DR-7351', date: '2026-12-22', amount: 18300, paid: 0 },
    ],
  },
];

const DAY_MS = 86_400_000;

export const addDays = (isoDate: string, days: number): string =>
  new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

export const DEFAULT_SOA_ROWS = DEMO_STATEMENTS.flatMap((statement) => {
  let runningBalance = 0;
  return statement.invoices.map((invoice) => {
    const invoiceBalance = invoice.amount - invoice.paid;
    runningBalance += invoiceBalance;
    return {
      id: `soa-${invoice.no}`,
      soaNumber: statement.soaNumber,
      clientName: statement.clientName,
      terms: `${statement.termsDays} days`,
      salesperson: statement.salesperson,
      preparedBy: statement.preparedBy,
      salesInvoiceNo: invoice.no,
      drNo: invoice.dr,
      siDate: invoice.date,
      dueDate: addDays(invoice.date, statement.termsDays),
      invoiceAmount: invoice.amount,
      amountPaid: invoice.paid,
      invoiceBalance,
      runningBalance,
    };
  });
});

export const DEMO_COLLECTIONS = [
  { checkNo: 'CHK-FICB-40812', bank: 'First Islands Commercial Bank (FICB)', date: '2026-12-16', amount: 35000, customer: 'St. Claire General Hospital', invoiceNo: 'INV-8392' },
  { checkNo: 'CHK-FICB-40877', bank: 'First Islands Commercial Bank (FICB)', date: '2026-12-21', amount: 20000, customer: 'Harborview Diagnostic Laboratory', invoiceNo: 'INV-8402' },
  { checkNo: 'CHK-NMSB-11874', bank: 'Northern Mutual Savings Bank (NMSB)', date: '2026-12-10', amount: 58600, customer: 'Westbrook Pathology & Reference Lab', invoiceNo: 'INV-8388' },
];

export const DEFAULT_QBO_QUEUE = [
  { id: 'qbo-1', docType: 'Customer Payment Collection', docNumber: 'CHK-NMSB-11874', entityName: 'Westbrook Pathology & Reference Lab', amount: 58600, qboRefId: 'DEMO-PMT-11874', syncStatus: 'SYNCED', lastAttempt: '2026-12-10T08:20:00Z', errorMessage: '' },
  { id: 'qbo-2', docType: 'Customer Payment Collection', docNumber: 'CHK-FICB-40812', entityName: 'St. Claire General Hospital', amount: 35000, qboRefId: 'Awaiting Manual Export', syncStatus: 'QUEUED', lastAttempt: '2026-12-16T08:45:00Z', errorMessage: '' },
  { id: 'qbo-3', docType: 'Sales Invoice', docNumber: 'INV-8410', entityName: 'St. Claire General Hospital', amount: 22400, qboRefId: 'DEMO-INV-8410', syncStatus: 'SYNCED', lastAttempt: '2026-11-12T06:30:00Z', errorMessage: '' },
  { id: 'qbo-4', docType: 'Sales Invoice', docNumber: 'INV-8437', entityName: 'Harborview Diagnostic Laboratory', amount: 63400, qboRefId: 'Awaiting Manual Export', syncStatus: 'ERROR', lastAttempt: '2026-12-02T07:05:00Z', errorMessage: 'The client name does not match the QuickBooks customer record.' },
  { id: 'qbo-5', docType: 'Sales Invoice', docNumber: 'INV-8461', entityName: 'Pinecrest Community Medical Center', amount: 137400, qboRefId: 'Awaiting Manual Export', syncStatus: 'QUEUED', lastAttempt: '2026-12-18T05:40:00Z', errorMessage: '' },
  { id: 'qbo-6', docType: 'Vendor Bill', docNumber: 'PO-2026-1233 / MER-VI-9931', entityName: 'Meridian Labware & Buffers Inc.', amount: 576000, qboRefId: 'DEMO-BILL-9931', syncStatus: 'SYNCED', lastAttempt: '2026-12-29T07:10:00Z', errorMessage: '' },
];

export const DEFAULT_AUDIT_LOGS = [
  ['2026-12-29T07:10:00Z', 'Hannah Brooks', 'Marked vendor bill MER-VI-9931 as exported to QuickBooks'],
  ['2026-12-29T06:42:00Z', 'Hannah Brooks', 'Verified the 3-way match for MER-VI-9931 against PO-2026-1233'],
  ['2026-12-28T03:15:00Z', 'Claire Bennett', 'Recorded vendor invoice MER-VI-9931 for PO-2026-1233'],
  ['2026-12-28T01:50:00Z', 'Marcus Sullivan', 'Received 320 bottles of ACC-HEMA-309 for PO-2026-1233'],
  ['2026-12-22T08:30:00Z', 'Rachel Morgan', 'Approved PO-2026-1229 and passed it to the Board'],
  ['2026-12-22T02:05:00Z', 'Ethan Carter', 'Created RFQ-2026-0146 for Pinecrest Community Medical Center'],
  ['2026-12-21T06:20:00Z', 'Ethan Carter', 'Submitted quotation QTN-2026-0538 for approval'],
  ['2026-12-21T05:55:00Z', 'Claire Bennett', 'Allocated check CHK-FICB-40877 to INV-8402'],
  ['2026-12-21T01:40:00Z', 'Rachel Morgan', 'Rejected payment request RFP-2026-0222: already billed on RFP-2026-0208'],
  ['2026-12-19T03:25:00Z', 'Daniel Foster', 'Created PO-2026-1219 as a shortage exception'],
  ['2026-12-18T07:45:00Z', 'Lauren Mitchell', 'Reviewed and approved quotation QTN-2026-0531'],
  ['2026-12-18T02:30:00Z', 'Claire Bennett', 'Recorded vendor invoice KIN-VI-2408 for PO-2026-1204'],
  ['2026-12-16T08:45:00Z', 'Hannah Brooks', 'Allocated check CHK-FICB-40812 to INV-8392'],
  ['2026-12-15T06:10:00Z', 'Marcus Sullivan', 'Received 350 trays of ACC-VACU-701 for PO-2026-1198'],
  ['2026-12-09T05:35:00Z', 'Nathan Reed', 'Recorded client acceptance of QTN-2026-0497, client order CPO-2026-431'],
  ['2026-12-08T04:00:00Z', 'Rachel Morgan', 'Rejected quotation QTN-2026-0509: margin below 30%'],
  ['2026-12-01T03:20:00Z', 'Hannah Brooks', 'Released RFP-2026-0201 through First Islands Commercial Bank (FICB)'],
  ['2026-11-12T01:15:00Z', 'Arthur Pendelton', 'Changed the access of Nathan Reed to Sales'],
].map(([time, user, action], index) => ({ id: `log-${index + 1}`, time, user, action }));

export const DEMO_USERS = [
  { id: 'user-1', name: 'System Administrator', email: 'admin@accustandard.example', jobTitle: 'System administrator', role: 'Admin' },
  { id: 'user-2', name: 'Arthur Pendelton', email: 'arthur.pendelton@accustandard.example', jobTitle: 'Chairman of the Board', role: 'Board Chairman' },
  { id: 'user-3', name: 'Rachel Morgan', email: 'rachel.morgan@accustandard.example', jobTitle: 'General manager', role: 'General Manager' },
  { id: 'user-4', name: 'Hannah Brooks', email: 'hannah.brooks@accustandard.example', jobTitle: 'Senior bookkeeper', role: 'Bookkeeper' },
  { id: 'user-5', name: 'Claire Bennett', email: 'claire.bennett@accustandard.example', jobTitle: 'Accounts payable clerk', role: 'Bookkeeper' },
  { id: 'user-6', name: 'Lauren Mitchell', email: 'lauren.mitchell@accustandard.example', jobTitle: 'Marketing manager', role: 'Marketing' },
  { id: 'user-7', name: 'Ethan Carter', email: 'ethan.carter@accustandard.example', jobTitle: 'Sales officer', role: 'Sales' },
  { id: 'user-8', name: 'Nathan Reed', email: 'nathan.reed@accustandard.example', jobTitle: 'Sales officer', role: 'Sales' },
  { id: 'user-9', name: 'Marcus Sullivan', email: 'marcus.sullivan@accustandard.example', jobTitle: 'Warehouse supervisor', role: 'Warehouse' },
  { id: 'user-10', name: 'Daniel Foster', email: 'daniel.foster@accustandard.example', jobTitle: 'Purchasing officer', role: 'Warehouse' },
];

export const GL_ACCOUNTS = [
  '6100 - Freight & Delivery',
  '6200 - Utilities Expense',
  '6300 - Professional & Calibration Fees',
  '6400 - Office Supplies',
  '6500 - Maintenance & Repairs',
];

export const DEMO_VENDORS = [
  'Chromatek Analytical Systems',
  'ClearDrop Clinical Supplies',
  'HemaCore Instruments Ltd.',
  'Kinetix BioReagents Corp.',
  'Meridian Labware & Buffers Inc.',
];
