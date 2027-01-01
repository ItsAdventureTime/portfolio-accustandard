import {
  canApproveApprovalStage,
  getNextApprovalStage,
  type ApprovalRecord,
  type ApprovalStage,
  type PurchaseOrderRecord,
} from '@/lib/permissions';

export type WorkflowTone = 'waiting' | 'done' | 'problem' | 'neutral';

export interface WorkflowSummary {
  label: string;
  nextStep: string;
  withRole: string | null;
  tone: WorkflowTone;
}

export interface VendorInvoiceLike {
  poNumber?: string;
  invoiceNumber?: string;
  matchStatus?: string;
  [key: string]: unknown;
}

export interface PaymentRequestLike {
  rfpNo?: string;
  status?: string;
  requestedBy?: string;
  [key: string]: unknown;
}

export interface QuotationLike {
  qrn?: string;
  status?: string;
  maker?: string;
  requestedBy?: string;
  [key: string]: unknown;
}

const PLACEHOLDER_INVOICE_REFS = new Set([
  '',
  'n/a',
  'na',
  'none',
  '-',
  'pending',
  'awaiting receipt',
  'not recorded',
]);

const UTC_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function toSentenceCase(value: unknown): string {
  const raw = String(value ?? '').trim();
  if (!raw) return 'Unknown';
  const normalized = raw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function formatDate(value: unknown): string {
  if (value === null || value === undefined) return 'Not recorded';
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime()) || value.getUTCFullYear() < 1900) return 'Not recorded';
    return UTC_DATE_FORMATTER.format(value);
  }
  const raw = String(value).trim();
  if (!raw) return 'Not recorded';

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  let parsed: Date;
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  } else {
    const normalized = raw.replace(' ', 'T');
    parsed = new Date(normalized);
  }

  if (Number.isNaN(parsed.getTime()) || parsed.getUTCFullYear() < 1900) {
    return 'Not recorded';
  }
  return UTC_DATE_FORMATTER.format(parsed);
}

export function parseDateTimestamp(value: unknown): number {
  if (value instanceof Date) {
    const time = value.getTime();
    return Number.isNaN(time) || value.getUTCFullYear() < 1900 ? 0 : time;
  }
  const raw = String(value ?? '').trim();
  if (!raw) return 0;
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  const parsed = dateOnlyMatch
    ? new Date(Date.UTC(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3])))
    : new Date(raw.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime()) || parsed.getUTCFullYear() < 1900) return 0;
  return parsed.getTime();
}

export function formatPeso(amount: unknown): string {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  const sign = safe < 0 ? '-' : '';
  const formatted = Math.abs(safe).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}₱${formatted}`;
}

export function isApprovalRejected(approval?: ApprovalRecord | null): boolean {
  if (!approval) return false;
  return (
    approval.reviewerStatus === 'REJECTED' ||
    approval.gmStatus === 'REJECTED' ||
    approval.boardStatus === 'REJECTED'
  );
}

export function hasRecordedVendorInvoice(
  po: PurchaseOrderRecord,
  vendorInvoices?: readonly VendorInvoiceLike[],
): boolean {
  if (vendorInvoices && po.poNumber) {
    const linked = vendorInvoices.find((inv) => inv.poNumber === po.poNumber);
    if (linked && String(linked.invoiceNumber || '').trim() !== '') return true;
  }
  const ref = String(po.invoiceRef ?? '').trim().toLowerCase();
  return !PLACEHOLDER_INVOICE_REFS.has(ref);
}

export function describePurchaseOrderWorkflow(
  po: PurchaseOrderRecord,
  approval?: ApprovalRecord | null,
  vendorInvoices?: readonly VendorInvoiceLike[],
): WorkflowSummary {
  const status = String(po.status ?? '').trim().toUpperCase();

  if (status === 'REJECTED' || isApprovalRejected(approval)) {
    return { label: 'Rejected', nextStep: 'None', withRole: null, tone: 'problem' };
  }

  if (approval) {
    if (approval.reviewerStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'Accounting review', withRole: 'Bookkeeper', tone: 'waiting' };
    }
    if (approval.gmStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'General Manager decision', withRole: 'General Manager', tone: 'waiting' };
    }
    if (approval.boardStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'Board decision', withRole: 'Board Chairman', tone: 'waiting' };
    }
  }

  switch (status) {
    case 'APPROVED':
    case 'PENDING_RECEIVING':
    case 'AWAITING_RECEIVING':
      return { label: 'Ready to receive', nextStep: 'Receive goods', withRole: 'Warehouse', tone: 'waiting' };
    case 'PARTIALLY_RECEIVED':
      return { label: 'Partly received', nextStep: 'Receive goods', withRole: 'Warehouse', tone: 'waiting' };
    case 'AWAITING_VENDOR_INVOICE':
      if (hasRecordedVendorInvoice(po, vendorInvoices)) {
        return { label: 'Needs match', nextStep: 'Match vendor invoice', withRole: 'Bookkeeper', tone: 'waiting' };
      }
      return { label: 'Needs invoice', nextStep: 'Record vendor invoice', withRole: 'Bookkeeper', tone: 'waiting' };
    case 'VERIFIED_3WAY':
      return { label: 'Matched', nextStep: 'None', withRole: null, tone: 'done' };
    default:
      return { label: toSentenceCase(status), nextStep: 'None', withRole: null, tone: 'neutral' };
  }
}

export function describePaymentRequestWorkflow(
  rfp: PaymentRequestLike,
  approval?: ApprovalRecord | null,
): WorkflowSummary {
  const status = String(rfp.status ?? '').trim().toUpperCase();

  if (status === 'REJECTED' || isApprovalRejected(approval)) {
    return { label: 'Rejected', nextStep: 'None', withRole: null, tone: 'problem' };
  }

  if (approval) {
    if (approval.reviewerStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'Accounting review', withRole: 'Bookkeeper', tone: 'waiting' };
    }
    if (approval.gmStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'General Manager decision', withRole: 'General Manager', tone: 'waiting' };
    }
    if (approval.boardStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'Board decision', withRole: 'Board Chairman', tone: 'waiting' };
    }
  }

  switch (status) {
    case 'APPROVED':
    case 'APPROVED_BOARD':
    case 'PENDING_BANK_RELEASING':
      return { label: 'Approved', nextStep: 'Release payment', withRole: 'Bookkeeper', tone: 'waiting' };
    case 'DISBURSED_PAID':
      return { label: 'Paid', nextStep: 'None', withRole: null, tone: 'done' };
    default:
      return { label: toSentenceCase(status), nextStep: 'None', withRole: null, tone: 'neutral' };
  }
}

export function describeQuotationWorkflow(
  quotation: QuotationLike,
  approval?: ApprovalRecord | null,
): WorkflowSummary {
  const status = String(quotation.status ?? '').trim().toUpperCase();
  const maker =
    String(approval?.maker || quotation.maker || quotation.requestedBy || '').trim() || 'Sales';

  if (status === 'REJECTED' || isApprovalRejected(approval)) {
    return { label: 'Rejected', nextStep: 'None', withRole: null, tone: 'problem' };
  }

  if (approval) {
    if (approval.reviewerStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'Marketing review', withRole: 'Marketing', tone: 'waiting' };
    }
    if (approval.gmStatus === 'PENDING') {
      return { label: 'Needs approval', nextStep: 'General Manager decision', withRole: 'General Manager', tone: 'waiting' };
    }
  }

  switch (status) {
    case 'AWAITING_CLIENT_APPROVAL':
    case 'PENDING_CLIENT_SIGNATURE':
    case 'CLIENT_APPROVAL_PENDING':
      return { label: 'Waiting on client', nextStep: 'Client acceptance', withRole: maker, tone: 'waiting' };
    case 'DRAFT':
      return { label: 'Draft', nextStep: 'Finish quotation', withRole: maker, tone: 'waiting' };
    case 'CLIENT_APPROVED':
    case 'ACCEPTED':
      return { label: 'Accepted', nextStep: 'None', withRole: null, tone: 'done' };
    default:
      return { label: toSentenceCase(status), nextStep: 'None', withRole: null, tone: 'neutral' };
  }
}

export type StageCellKind = 'approved' | 'yours' | 'after' | 'waiting' | 'not_needed' | 'rejected';

export interface StageCellDisplay {
  text: string;
  kind: StageCellKind;
}

const STAGE_ORDER: readonly ApprovalStage[] = ['reviewer', 'gm', 'board'];

export function describeApprovalStageCell(
  stage: ApprovalStage,
  approval: ApprovalRecord,
  activeRole: string,
): StageCellDisplay {
  const rawStatus =
    stage === 'reviewer'
      ? approval.reviewerStatus
      : stage === 'gm'
        ? approval.gmStatus
        : approval.type === 'Sales Quotation'
          ? 'NOT_REQUIRED'
          : approval.boardStatus;

  if (rawStatus === 'APPROVED') return { text: 'Approved', kind: 'approved' };
  if (rawStatus === 'REJECTED') return { text: 'Rejected', kind: 'rejected' };
  if (rawStatus === 'NOT_REQUIRED' || !rawStatus) return { text: 'Not needed', kind: 'not_needed' };

  const activeStage = getNextApprovalStage(approval);
  if (activeStage === stage && canApproveApprovalStage(activeRole, stage, approval)) {
    return { text: 'Your decision', kind: 'yours' };
  }

  if (
    activeStage &&
    canApproveApprovalStage(activeRole, activeStage, approval) &&
    STAGE_ORDER.indexOf(stage) > STAGE_ORDER.indexOf(activeStage)
  ) {
    return { text: 'After you', kind: 'after' };
  }

  return { text: 'Waiting', kind: 'waiting' };
}

export function describeApprovalSummary(approval?: ApprovalRecord | null): string {
  if (!approval) return 'No approval record';
  if (isApprovalRejected(approval)) return 'Rejected';
  if (approval.reviewerStatus === 'PENDING') {
    return approval.type === 'Sales Quotation'
      ? 'Awaiting Marketing review'
      : 'Awaiting Accounting review';
  }
  if (approval.gmStatus === 'PENDING') {
    return 'Reviewed, General Manager decides';
  }
  if (approval.type !== 'Sales Quotation' && approval.boardStatus === 'PENDING') {
    return 'General Manager approved, Board decides';
  }
  return 'Fully approved';
}

export function getApproveActionLabel(docType?: string): string {
  if (docType === 'Purchase Order') return 'Approve PO';
  if (docType === 'Request for Payment') return 'Approve request';
  if (docType === 'Sales Quotation') return 'Approve quotation';
  return 'Approve';
}
