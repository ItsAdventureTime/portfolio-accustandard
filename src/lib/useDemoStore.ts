'use client';

import { useState, useEffect, useCallback } from 'react';

// Default seed data for the AccuStandard portfolio demo.
export const DEFAULT_INVENTORY = [
  {
    id: 'inv-1',
    sku: 'ACC-CULT-101',
    description: 'Blood Culture Calibration Control Kit, 24 vials',
    itemClass: 'Class 1 (Fast-Moving)',
    location: 'Central Depot (PH)',
    lotNumber: 'LOT-2026-A9',
    expiryDate: '2027-11-30',
    onHand: 45,
    reserved: 5,
    available: 40,
    unit: 'Kits',
    wmaCost: 500.0,
    status: 'NORMAL',
  },
  {
    id: 'inv-2',
    sku: 'ACC-CHEM-204',
    description: 'Clinical Chemistry Metabolic Panel Kit',
    itemClass: 'Class 2 (Controlled)',
    location: 'North Hub (PH)',
    lotNumber: 'LOT-2026-B2',
    expiryDate: '2026-09-15',
    onHand: 120,
    reserved: 20,
    available: 100,
    unit: 'Boxes',
    wmaCost: 1100.0,
    status: 'NEAR_EXPIRY',
  },
  {
    id: 'inv-3',
    sku: 'ACC-HEMA-309',
    description: '5-Part Hematology Lyse Reagent, 5L',
    itemClass: 'Class 1 (Fast-Moving)',
    location: 'North Hub (PH)',
    lotNumber: 'LOT-2026-C8',
    expiryDate: '2028-03-20',
    onHand: 200,
    reserved: 10,
    available: 190,
    unit: 'Bottles',
    wmaCost: 1800.0,
    status: 'NORMAL',
  },
  {
    id: 'inv-4',
    sku: 'ACC-URIN-412',
    description: '11-Parameter Urinalysis Test Strips, 100/canister',
    itemClass: 'Class 1 (Fast-Moving)',
    location: 'Central Depot (PH)',
    lotNumber: 'LOT-2026-D4',
    expiryDate: '2027-06-10',
    onHand: 85,
    reserved: 0,
    available: 85,
    unit: 'Canisters',
    wmaCost: 380.0,
    status: 'NORMAL',
  },
];

export const DEFAULT_COSTING_HISTORY = [
  {
    id: 'cost-1',
    sku: 'ACC-CULT-101',
    previousWma: 500.0,
    incomingQty: 20,
    incomingUnitCost: 600.0,
    newWma: 516.67,
    transactionType: 'GOODS_RECEIPT',
    referenceNo: 'GR-2026-0041',
    createdAt: '2026-08-04 10:15:00',
  },
];

export const DEFAULT_REPLENISHMENT_PLANNER = [
  {
    id: 'rep-1',
    sku: 'ACC-CULT-101',
    description: 'Blood Culture Calibration Control Kit, 24 vials',
    itemClass: 'Class 1 (Fast-Moving)',
    availableStock: 40,
    reservedStock: 5,
    openCustomerDemand: 30,
    criticalLevel: 50,
    proposedOrderQty: 60,
    leadTimeDays: 14,
    supplier: 'Kinetix BioReagents Corp.',
    linkedCustomerPO: 'N/A',
    status: 'REORDER_RECOMMENDED',
  },
  {
    id: 'rep-2',
    sku: 'ACC-CHEM-204',
    description: 'Clinical Chemistry Metabolic Panel Kit',
    itemClass: 'Class 2 (Controlled)',
    availableStock: 100,
    reservedStock: 20,
    openCustomerDemand: 45,
    criticalLevel: 80,
    proposedOrderQty: 50,
    leadTimeDays: 21,
    supplier: 'HemaCore Instruments Ltd.',
    linkedCustomerPO: 'N/A',
    status: 'FORECAST_REVIEW',
  },
  {
    id: 'rep-3',
    sku: 'ACC-CHRO-905',
    description: 'HbA1c Ion-Exchange Chromatography Column',
    itemClass: 'Class 3 (Short-Expiry / Special)',
    availableStock: 2,
    reservedStock: 2,
    openCustomerDemand: 5,
    criticalLevel: 2,
    proposedOrderQty: 5,
    leadTimeDays: 30,
    supplier: 'Chromatek Analytical Systems',
    linkedCustomerPO: 'CPO-2026-410',
    status: 'PO_LINKED_READY',
  },
];

export const DEFAULT_RFQS = [
  {
    id: 'rfq-1',
    rfqNo: 'RFQ-2026-0115',
    customerName: 'St. Claire General Hospital',
    requestedBy: 'Ethan Carter',
    facilityOwnership: 'Private',
    institutionalCharacter: 'Tertiary Hospital',
    setupType: 'Initial Setup',
    isRtu: true,
    hasRtuCensusAttachment: true,
    rtuCensusAttachmentName: 'St_Claire_3Month_Test_Census_Validated.pdf',
    censusPerDay: 210,
    existingMachine: 'HemaCore HC-580',
    existingSupplier: 'HemaCore Instruments Ltd.',
    contractYears: 3,
    specialRequest: 'Requires LIS auto-bi-directional connection',
    remarks: 'High priority account for Q3 contract expansion',
    marketingRoiStatus: 'ROI_COMPLETED',
    proposedSellingPrice: 48600.0,
    landedCostPerUnit: 28350.0,
    expectedMarginPct: 41.67,
    activeRoiId: 'roi-1',
    ownerRole: 'Sales',
    currentStage: 'PENDING_MARKETING_ROI',
  },
  {
    id: 'rfq-2',
    rfqNo: 'RFQ-2026-0129',
    customerName: 'Harborview Diagnostic Laboratory',
    requestedBy: 'Nathan Reed',
    facilityOwnership: 'Private',
    institutionalCharacter: 'Diagnostic Clinic',
    setupType: 'Upgrade Only',
    isRtu: true,
    hasRtuCensusAttachment: false,
    rtuCensusAttachmentName: null,
    censusPerDay: 115,
    existingMachine: 'CellTrack CT-240',
    existingSupplier: 'ClearDrop Clinical Supplies',
    contractYears: 1,
    specialRequest: 'Include 1-year PMS maintenance agreement',
    remarks: 'Awaiting the 3-month validated test census attachment before marketing submission',
    marketingRoiStatus: 'PENDING_ROI',
    proposedSellingPrice: 74250.0,
    landedCostPerUnit: 43500.0,
    expectedMarginPct: 41.41,
    activeRoiId: null,
    ownerRole: 'Sales',
    currentStage: 'DRAFT',
  },
];

export const DEFAULT_ROIS = [
  {
    id: 'roi-1',
    rfqId: 'rfq-1',
    version: 1,
    isActive: true,
    equipmentCost: 250000.0,
    installationCost: 35000.0,
    operatingAssumptions: {
      dailyTestVolume: 210,
      reagentCostPerTest: 45.0,
      sellingPricePerTest: 110.0,
      workingDaysPerYear: 360,
    },
    postInstallCosts: {
      annualPmsCost: 20000.0,
      logisticsCostPerMonth: 5000.0,
    },
    perSkuEconomics: [
      { sku: 'ACC-CULT-101', name: 'Blood Culture Calibration Control Kit', cost: 500.0, price: 950.0, annualQty: 240 },
    ],
    annualContribution: 231000.0,
    roiYears: 1.23,
  },
];

export const DEFAULT_APPROVALS = [
  {
    id: 'app-1',
    qrn: 'QTN-2026-0418',
    type: 'Sales Quotation',
    maker: 'Ethan Carter',
    reviewerStatus: 'APPROVED',
    gmStatus: 'APPROVED',
    boardStatus: 'NOT_REQUIRED',
    totalAmount: 48600.0,
    createdAt: '2026-04-18T00:00:00Z',
    ownerRole: 'Client',
    currentStage: 'AWAITING_CLIENT_APPROVAL',
  },
  {
    id: 'app-2',
    qrn: 'PO-2026-1204',
    type: 'Purchase Order',
    maker: 'Daniel Foster',
    reviewerStatus: 'APPROVED',
    gmStatus: 'APPROVED',
    boardStatus: 'NOT_REQUIRED',
    totalAmount: 168000.0,
    createdAt: '2026-07-20T00:00:00Z',
    ownerRole: 'Bookkeeper',
    currentStage: 'AWAITING_VENDOR_INVOICE',
  },
  {
    id: 'app-3',
    qrn: 'RFP-2026-0208',
    type: 'Request for Payment',
    maker: 'Hannah Brooks',
    reviewerStatus: 'APPROVED',
    gmStatus: 'APPROVED',
    boardStatus: 'APPROVED',
    totalAmount: 16400.0,
    createdAt: '2026-08-03T00:00:00Z',
    ownerRole: 'Bookkeeper',
    currentStage: 'READY_FOR_RELEASE',
  },
  {
    id: 'app-4',
    qrn: 'PO-2026-1219',
    type: 'Purchase Order',
    maker: 'Daniel Foster',
    reviewerStatus: 'APPROVED',
    gmStatus: 'PENDING',
    boardStatus: 'PENDING',
    totalAmount: 495000.0,
    createdAt: '2026-08-10T00:00:00Z',
    ownerRole: 'General Manager',
    currentStage: 'PENDING_GM_APPROVAL',
  },
  {
    id: 'app-5',
    qrn: 'PO-2026-1233',
    type: 'Purchase Order',
    maker: 'Daniel Foster',
    reviewerStatus: 'APPROVED',
    gmStatus: 'APPROVED',
    boardStatus: 'NOT_REQUIRED',
    totalAmount: 576000.0,
    createdAt: '2026-08-05T00:00:00Z',
    ownerRole: 'Bookkeeper',
    currentStage: 'VERIFIED_3WAY',
  },
  {
    id: 'app-6',
    qrn: 'RFP-2026-0215',
    type: 'Request for Payment',
    maker: 'Hannah Brooks',
    reviewerStatus: 'APPROVED',
    gmStatus: 'PENDING',
    boardStatus: 'NOT_REQUIRED',
    totalAmount: 38900.0,
    createdAt: '2026-08-17T00:00:00Z',
    ownerRole: 'General Manager',
    currentStage: 'PENDING_GM_APPROVAL',
  },
];

export const DEFAULT_QUOTATIONS = [
  {
    id: 'quote-1',
    qrn: 'QTN-2026-0418',
    rfqNo: 'RFQ-2026-0115',
    roiId: 'roi-1',
    quotationDate: 'April 18, 2026',
    clientName: 'Dr. Evelyn Harper',
    clientFacility: 'St. Claire General Hospital',
    clientAddress: 'Main Hospital Campus, Philippines',
    itemDescription: 'Blood Culture Calibration Control Kit, 24 vials',
    packaging: '1 Kit',
    unitPrice: 48600.0,
    quantity: 1,
    totalPrice: 48600.0,
    status: 'AWAITING_CLIENT_APPROVAL',
    clientApprovalEvidence: null,
    clientApprovalDate: null,
    clientPoReference: null,
    isFulfillmentAllowed: false,
  },
  {
    id: 'quote-2',
    qrn: 'QTN-2026-0522',
    rfqNo: 'RFQ-2026-0129',
    roiId: null,
    quotationDate: 'May 22, 2026',
    clientName: 'Dr. Benjamin Cole',
    clientFacility: 'Harborview Diagnostic Laboratory',
    clientAddress: 'Outpatient Clinical Wing, Philippines',
    itemDescription: 'Clinical Chemistry Metabolic Panel Kit',
    packaging: '1 Box',
    unitPrice: 74250.0,
    quantity: 1,
    totalPrice: 74250.0,
    status: 'DRAFT',
    clientApprovalEvidence: null,
    clientApprovalDate: null,
    clientPoReference: null,
    isFulfillmentAllowed: false,
  },
];

export const DEFAULT_SOA_ROWS = [
  {
    id: 'soa-1',
    clientName: 'St. Claire General Hospital',
    salesInvoiceNo: 'INV-8410',
    drNo: 'DR-7302',
    siDate: '18-Jun-2026',
    dueDate: '7/18/2026',
    terms: '30 Days Net',
    ageDays: 47,
    invoiceAmount: 22400.0,
    amountPaid: 0.0,
    invoiceBalance: 22400.0,
    runningBalance: 22400.0,
    isFinalized: false,
    finalizedByRole: null,
  },
  {
    id: 'soa-2',
    clientName: 'St. Claire General Hospital',
    salesInvoiceNo: 'INV-8429',
    drNo: 'DR-7318',
    siDate: '26-Jun-2026',
    dueDate: '7/26/2026',
    terms: '30 Days Net',
    ageDays: 39,
    invoiceAmount: 6850.0,
    amountPaid: 0.0,
    invoiceBalance: 6850.0,
    runningBalance: 29250.0,
    isFinalized: false,
    finalizedByRole: null,
  },
  {
    id: 'soa-3',
    clientName: 'St. Claire General Hospital',
    salesInvoiceNo: 'INV-8455',
    drNo: 'DR-7341',
    siDate: '30-Jun-2026',
    dueDate: '7/30/2026',
    terms: '30 Days Net',
    ageDays: 35,
    invoiceAmount: 19500.0,
    amountPaid: 0.0,
    invoiceBalance: 19500.0,
    runningBalance: 48750.0,
    isFinalized: false,
    finalizedByRole: null,
  },
];

export const DEFAULT_COLLECTIONS = [
  {
    id: 'col-1',
    checkNo: 'CHK-FICB-40812',
    bank: 'First Islands Commercial Bank (FICB)',
    date: '2026-08-01',
    amount: 35000.0,
    customer: 'St. Claire General Hospital',
    allocatedInvoices: [
      { invoiceNo: 'INV-8410', allocatedAmount: 22400.0 },
      { invoiceNo: 'INV-8429', allocatedAmount: 6850.0 },
    ],
    unappliedCredit: 5750.0,
    status: 'POSTED_TO_QBO',
  },
];

export const DEFAULT_PO_LIST = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-1204',
    vendorName: 'Kinetix BioReagents Corp.',
    itemDescription: 'Blood Culture Calibration Control Kit, 24 vials',
    sku: 'ACC-CULT-101',
    itemClass: 'Class 1 (Fast-Moving)',
    poQty: 336,
    rrQtyReceived: 336,
    orderDate: '2026-07-20',
    createdAt: '2026-07-20T00:00:00Z',
    invoiceRef: 'KIN-VI-2408',
    totalAmount: 168000.0,
    accountingApproved: true,
    gmApproved: true,
    boardApproved: false,
    isShortageException: false,
    shortageReason: null,
    status: 'AWAITING_VENDOR_INVOICE',
    ownerRole: 'Daniel Foster',
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-1219',
    vendorName: 'HemaCore Instruments Ltd.',
    itemDescription: 'Clinical Chemistry Metabolic Panel Kit',
    sku: 'ACC-CHEM-204',
    itemClass: 'Class 2 (Controlled)',
    poQty: 450,
    rrQtyReceived: 0,
    orderDate: '2026-08-10',
    createdAt: '2026-08-10T00:00:00Z',
    invoiceRef: 'Awaiting Receipt',
    totalAmount: 495000.0,
    accountingApproved: true,
    gmApproved: false,
    boardApproved: false,
    isShortageException: true,
    shortageReason: 'Demand spike at Central Depot',
    status: 'PENDING_GM',
    ownerRole: 'Daniel Foster',
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-1233',
    vendorName: 'Meridian Labware & Buffers Inc.',
    itemDescription: '5-Part Hematology Lyse Reagent, 5L',
    sku: 'ACC-HEMA-309',
    itemClass: 'Class 1 (Fast-Moving)',
    poQty: 320,
    rrQtyReceived: 320,
    orderDate: '2026-08-05',
    createdAt: '2026-08-05T00:00:00Z',
    invoiceRef: 'MER-VI-9931',
    totalAmount: 576000.0,
    accountingApproved: true,
    gmApproved: true,
    boardApproved: false,
    isShortageException: false,
    shortageReason: null,
    status: 'VERIFIED_3WAY',
    ownerRole: 'Daniel Foster',
  },
];

export const DEFAULT_VENDOR_INVOICES = [
  {
    id: 'vi-1',
    invoiceNumber: 'KIN-VI-2408',
    poNumber: 'PO-2026-1204',
    vendorName: 'Kinetix BioReagents Corp.',
    invoiceDate: '2026-07-28',
    totalAmount: 168000.0,
    attachmentUrl: 'Kinetix_BioReagents_Vendor_Invoice_2408.pdf',
    matchStatus: 'PENDING',
  },
  {
    id: 'vi-2',
    invoiceNumber: 'MER-VI-9931',
    poNumber: 'PO-2026-1233',
    vendorName: 'Meridian Labware & Buffers Inc.',
    invoiceDate: '2026-08-12',
    totalAmount: 576000.0,
    attachmentUrl: 'Meridian_Labware_Vendor_Invoice_9931.pdf',
    matchStatus: 'VERIFIED_3WAY',
  },
];

export const DEFAULT_GL_ACCOUNTS = [
  { code: '6100', name: 'Freight & Delivery', category: 'Expense', isActive: true },
  { code: '6200', name: 'Utilities Expense', category: 'Expense', isActive: true },
  { code: '6300', name: 'Professional & Calibration Fees', category: 'Expense', isActive: true },
  { code: '6400', name: 'Office & Warehouse Supplies', category: 'Expense', isActive: true },
  { code: '6500', name: 'Travel & Representation', category: 'Expense', isActive: false },
];

export const DEFAULT_RFP_LIST = [
  {
    id: 'rfp-1',
    rfpNo: 'RFP-2026-0208',
    payee: 'ColdRoute Express Logistics',
    glAccount: '6100 - Freight & Delivery',
    description: 'Cold-chain express shipping for hospital orders',
    amount: 16400.0,
    requestedBy: 'Hannah Brooks',
    createdAt: '2026-08-03T00:00:00Z',
    attachmentUrl: 'ColdRoute_Courier_Waybill_208.pdf',
    disbursementProof: 'FICB_Online_Transfer_Ref_40812.pdf',
    status: 'APPROVED_BOARD',
    ownerRole: 'Bookkeeper',
  },
  {
    id: 'rfp-2',
    rfpNo: 'RFP-2026-0215',
    payee: 'Philippine Grid Power Utility',
    glAccount: '6200 - Utilities Expense',
    description: 'Climate-control power bill for Central Depot',
    amount: 38900.0,
    requestedBy: 'Hannah Brooks',
    createdAt: '2026-08-17T00:00:00Z',
    attachmentUrl: 'PhilippineGrid_Bill_Aug2026.pdf',
    disbursementProof: null,
    status: 'PENDING_GM',
    ownerRole: 'General Manager',
  },
];

export const DEFAULT_QBO_QUEUE = [
  {
    id: 'qbo-1',
    docType: 'Sales Invoice',
    docNumber: 'INV-8410',
    entityName: 'St. Claire General Hospital',
    amount: 22400.0,
    qboRefId: 'QBO-INV-8410',
    syncStatus: 'SYNCED',
    lastAttempt: '2026-08-04 14:30:12',
    errorMessage: '',
  },
  {
    id: 'qbo-2',
    docType: 'Vendor Bill',
    docNumber: 'PO-2026-1204 / KIN-VI-2408',
    entityName: 'Kinetix BioReagents Corp.',
    amount: 168000.0,
    qboRefId: 'QBO-BILL-1204',
    syncStatus: 'SYNCED',
    lastAttempt: '2026-08-04 15:10:45',
    errorMessage: '',
  },
  {
    id: 'qbo-3',
    docType: 'Customer Payment Collection',
    docNumber: 'CHK-FICB-40812',
    entityName: 'St. Claire General Hospital',
    amount: 35000.0,
    qboRefId: 'Awaiting Sync',
    syncStatus: 'QUEUED',
    lastAttempt: '2026-08-05 08:45:00',
    errorMessage: '',
  },
];

export const DEFAULT_AUDIT_LOGS = [
  { id: '1', time: '02:55 PM', user: 'Ethan Carter', action: 'Created RFQ-2026-0115 with a validated test census attachment' },
  { id: '2', time: '03:10 PM', user: 'Lauren Mitchell, MLS', action: 'Completed ROI calculation version 1 for RFQ-2026-0115' },
  { id: '3', time: '03:14 PM', user: 'Rachel Morgan', action: 'Approved Quotation QTN-2026-0418 (direct to client approval)' },
];

const RESET_INTERVAL_MS = 30 * 60 * 1000;
const DEMO_RESET_TIME_KEY = 'accustandard_demo_reset_time';
const LEGACY_DEMO_RESET_TIME_KEY = 'accustanda_demo_reset_time';

export function useDemoStore() {
  const [lastResetTime, setLastResetTime] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(DEMO_RESET_TIME_KEY) ?? localStorage.getItem(LEGACY_DEMO_RESET_TIME_KEY);
      if (saved) {
        localStorage.setItem(DEMO_RESET_TIME_KEY, saved);
        localStorage.removeItem(LEGACY_DEMO_RESET_TIME_KEY);
        return Number(saved);
      }
    }
    return Date.now();
  });

  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);

  const resetDemoData = useCallback(() => {
    const now = Date.now();
    setLastResetTime(now);
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEMO_RESET_TIME_KEY, String(now));
      localStorage.removeItem(LEGACY_DEMO_RESET_TIME_KEY);
      localStorage.removeItem('accustandard_demo_state');
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - lastResetTime;
      const remaining = Math.max(0, Math.floor((RESET_INTERVAL_MS - elapsed) / 1000));
      setSecondsRemaining(remaining);

      if (remaining <= 0) {
        resetDemoData();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastResetTime, resetDemoData]);

  const formatTimer = useCallback(() => {
    const mins = Math.floor(secondsRemaining / 60);
    const secs = secondsRemaining % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }, [secondsRemaining]);

  return {
    secondsRemaining,
    formatTimer,
    resetDemoData,
  };
}
