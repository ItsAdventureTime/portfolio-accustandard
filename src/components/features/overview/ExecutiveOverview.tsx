'use client';

import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { RecordTable, type RecordColumn } from '@/components/common/RecordTable';
import {
  canAccessView,
  findFilters,
  getViewHref,
  selectReceivablePurchaseOrders,
  type AppView,
  type ViewFilters,
} from '@/lib/navigation';
import { useDecisionFocus } from '@/lib/useDecisionFocus';
import {
  canApproveApprovalStage,
  canRejectApprovalStage,
  canUseOperation,
  getNextApprovalStage,
  type ApprovalRecord,
  type ApprovalStage,
  type PurchaseOrderRecord,
  type Role,
  type RoleScopedDashboardData,
} from '@/lib/permissions';
import {
  describeApprovalStageCell,
  describePaymentRequestWorkflow,
  describePurchaseOrderWorkflow,
  describeQuotationWorkflow,
  formatCount,
  formatDate,
  formatPeso,
  getApproveActionLabel,
  parseDateTimestamp,
  type PaymentRequestLike,
  type QuotationLike,
  type StageCellDisplay,
  type VendorInvoiceLike,
} from '@/lib/workflow';

interface ExecutiveOverviewProps {
  approvalsList: readonly ApprovalRecord[];
  allApprovals: readonly ApprovalRecord[];
  poList: readonly PurchaseOrderRecord[];
  rfpList: readonly PaymentRequestLike[];
  quotationsList: readonly QuotationLike[];
  vendorInvoices: readonly VendorInvoiceLike[];
  roleScopedData: RoleScopedDashboardData;
  viewAsRole: Role;
  pathname: string;
  onApproveItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
  onRejectItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
  onSelectView: (view: AppView, filters?: ViewFilters) => void;
  onOpenQBOQueue?: () => void;
}

interface EnrichedApproval {
  id: string;
  qrn: string;
  type: string;
  maker: string;
  amount: number;
  submittedDate: string;
  submittedTs: number;
  counterparty: string;
  detailPrimaryLabel: string;
  detailPrimaryValue: string;
  shortageReason: string | null;
  detailSecondaryLabel: string;
  detailSecondaryValue: string;
  nextStage: ApprovalStage;
  approval: ApprovalRecord;
}

interface OperationalDocumentRow {
  key: string;
  docNumber: string;
  counterparty: string;
  item: string;
  amount: number;
  nextStep: string;
  withRole: string;
  targetView: AppView;
  isOwnTask: boolean;
}

const ROLES_WITHOUT_APPROVAL_STAGE = new Set<Role>(['Warehouse', 'Sales']);

const STAGE_CLASS: Record<Exclude<StageCellDisplay['kind'], 'approved'>, string> = {
  yours: 'font-bold text-brand-blue',
  rejected: 'font-semibold text-problem',
  after: 'text-ink-muted',
  waiting: 'text-ink-muted',
  not_needed: 'text-ink-muted',
};

const ApprovedBy = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1 align-bottom">
    <Check className="h-4 w-4 shrink-0 text-done" aria-hidden="true" />
    <span>{children}</span>
  </span>
);

const StageCell = ({ cell }: { cell: StageCellDisplay }) =>
  cell.kind === 'approved' ? <ApprovedBy>{cell.text}</ApprovedBy> : <span className={STAGE_CLASS[cell.kind]}>{cell.text}</span>;

interface WorkListProps {
  title: string;
  caption: string;
  rows: readonly OperationalDocumentRow[];
  renderLink: (row: OperationalDocumentRow, text: string, className: string) => React.ReactNode;
  /** Shows who has the document. Left out for your own tasks. */
  hasOwner?: boolean;
}

/** Documents that need no decision here. Each one opens on its own screen. */
function WorkList({ title, caption, rows, renderLink, hasOwner = false }: WorkListProps) {
  if (rows.length === 0) return null;
  const nextStep = (row: OperationalDocumentRow) =>
    hasOwner ? row.nextStep : renderLink(row, row.nextStep, 'lh-tap font-semibold text-brand-blue underline underline-offset-4');
  return (
    <section aria-label={title} className="space-y-2.5">
      <h2 className="lh-section-title">{title}</h2>
      <div className="lh-table-frame hidden lg:block">
        <table className="lh-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Document</th>
              <th scope="col">Vendor or client</th>
              <th scope="col" className="hidden min-[1440px]:table-cell">Item</th>
              <th scope="col" className="text-right">Amount</th>
              <th scope="col">Next step</th>
              {hasOwner && <th scope="col" className="hidden min-[1440px]:table-cell">With</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td className="whitespace-nowrap">
                  {renderLink(row, row.docNumber, 'font-semibold text-brand-blue underline-offset-4 hover:underline')}
                </td>
                <td>
                  {row.counterparty}
                  <span className="block text-ink-muted min-[1440px]:hidden">{row.item}</span>
                </td>
                <td className="hidden min-[1440px]:table-cell">{row.item}</td>
                <td className="whitespace-nowrap text-right font-semibold">{formatPeso(row.amount)}</td>
                <td className="whitespace-nowrap">
                  {nextStep(row)}
                  {hasOwner && <span className="block text-ink-muted min-[1440px]:hidden">With {row.withRole}</span>}
                </td>
                {hasOwner && <td className="hidden whitespace-nowrap min-[1440px]:table-cell">{row.withRole}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="border border-brand-navy lg:hidden">
        {rows.map((row) => (
          <li key={row.key} className="border-b border-line px-3.5 py-2 text-sm text-ink last:border-b-0">
            <div className="flex items-center justify-between gap-3">
              {renderLink(row, row.docNumber, 'lh-tap font-semibold text-brand-blue underline underline-offset-4')}
              <span className="font-semibold">{formatPeso(row.amount)}</span>
            </div>
            <p>{row.counterparty}</p>
            <p className="text-ink-muted">{row.item}</p>
            <p className="pb-1.5 pt-1">
              {nextStep(row)}
              {hasOwner && <span className="text-ink-muted">, with {row.withRole}</span>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  approvalsList,
  allApprovals,
  poList,
  rfpList,
  quotationsList,
  vendorInvoices,
  roleScopedData,
  viewAsRole,
  pathname,
  onApproveItem,
  onRejectItem,
  onSelectView,
  onOpenQBOQueue,
}) => {
  const hasApprovalRole = !ROLES_WITHOUT_APPROVAL_STAGE.has(viewAsRole);

  const [busyApprovalId, setBusyApprovalId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<EnrichedApproval | null>(null);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const { isLocked, finishDecision, failDecision } = useDecisionFocus(busyApprovalId !== null);

  const enrichedApprovals = useMemo<EnrichedApproval[]>(() => {
    const rows: EnrichedApproval[] = [];

    for (const item of approvalsList) {
      const nextStage = getNextApprovalStage(item);
      if (!nextStage || !canApproveApprovalStage(viewAsRole, nextStage, item)) continue;
      const id = String(item.id ?? item.qrn ?? '');
      const qrn = String(item.qrn ?? '');
      const type = String(item.type ?? 'Document');
      const maker = String(item.maker ?? 'Unknown');
      const amount = Number(item.totalAmount ?? 0);

      if (type === 'Purchase Order') {
        const po = poList.find((entry) => entry.poNumber === qrn);
        const rawDate = item.createdAt || po?.createdAt || po?.orderDate;
        const poQty = Number(po?.poQty ?? 0);
        const rrQty = Number(po?.rrQtyReceived ?? 0);
        const desc = String(po?.itemDescription ?? 'Purchase order item');
        rows.push({
          id,
          qrn,
          type,
          maker,
          amount: Number.isFinite(amount) ? amount : Number(po?.totalAmount ?? 0),
          submittedDate: formatDate(rawDate),
          submittedTs: parseDateTimestamp(rawDate),
          counterparty: String(po?.vendorName || 'Vendor not recorded'),
          detailPrimaryLabel: 'Order',
          detailPrimaryValue: poQty > 0 ? `${desc}, ${formatCount(poQty)} units` : desc,
          shortageReason: po?.shortageReason ? String(po.shortageReason) : null,
          detailSecondaryLabel: 'Received',
          detailSecondaryValue: poQty > 0 ? `${formatCount(rrQty)} of ${formatCount(poQty)}` : '0 of 0',
          nextStage,
          approval: item,
        });
      } else if (type === 'Request for Payment') {
        const rfp = rfpList.find((entry) => entry.rfpNo === qrn);
        const rawDate = item.createdAt || rfp?.createdAt;
        rows.push({
          id,
          qrn,
          type,
          maker,
          amount: Number.isFinite(amount) ? amount : Number(rfp?.amount ?? 0),
          submittedDate: formatDate(rawDate),
          submittedTs: parseDateTimestamp(rawDate),
          counterparty: String(rfp?.payee || 'Payee not recorded'),
          detailPrimaryLabel: 'Purpose',
          detailPrimaryValue: String(rfp?.description || 'Payment request'),
          shortageReason: null,
          detailSecondaryLabel: 'Account',
          detailSecondaryValue: String(rfp?.glAccount || 'Not recorded'),
          nextStage,
          approval: item,
        });
      } else {
        const quote = quotationsList.find((entry) => entry.qrn === qrn);
        const rawDate = item.createdAt || quote?.quotationDate;
        const items = (quote?.items ?? []) as any[];
        const lines: any[] = items.length > 0 ? items : [{ description: quote?.itemDescription ?? 'Sales quotation', quantity: quote?.quantity }];
        rows.push({
          id,
          qrn,
          type,
          maker,
          amount: Number.isFinite(amount) ? amount : Number(quote?.totalPrice ?? 0),
          submittedDate: formatDate(rawDate),
          submittedTs: parseDateTimestamp(rawDate),
          counterparty: String(quote?.clientFacility || quote?.clientName || 'Client not recorded'),
          detailPrimaryLabel: 'Quotation',
          detailPrimaryValue: lines
            .map((line) => `${line.description}, ${formatCount(Number(line.quantity) || 1)} ${Number(line.quantity) > 1 ? 'units' : 'unit'}`)
            .join('; '),
          shortageReason: null,
          detailSecondaryLabel: 'Client contact',
          detailSecondaryValue: String(quote?.clientName || 'Not recorded'),
          nextStage,
          approval: item,
        });
      }
    }

    return rows.sort((a, b) => {
      if (a.submittedTs !== b.submittedTs) return a.submittedTs - b.submittedTs;
      return a.qrn.localeCompare(b.qrn);
    });
  }, [approvalsList, poList, quotationsList, rfpList, viewAsRole]);

  const pendingQrnSet = useMemo(
    () => new Set(enrichedApprovals.map((row) => row.qrn)),
    [enrichedApprovals],
  );

  const { otherTasks, inProgressWithOthers } = useMemo(() => {
    const own: OperationalDocumentRow[] = [];
    const others: OperationalDocumentRow[] = [];

    if (canAccessView(viewAsRole, 'purchasing')) {
      for (const po of poList) {
        const poNumber = String(po.poNumber ?? '');
        if (!poNumber || pendingQrnSet.has(poNumber)) continue;
        const approval = allApprovals.find((a) => a.qrn === poNumber) ?? null;
        const wf = describePurchaseOrderWorkflow(po, approval, vendorInvoices);
        if (wf.nextStep === 'None' || !wf.withRole) continue;

        const isOwn = wf.label !== 'Needs approval' && wf.withRole === viewAsRole;
        const row: OperationalDocumentRow = {
          key: `po-${poNumber}`,
          docNumber: poNumber,
          counterparty: String(po.vendorName || 'Vendor not recorded'),
          item: String(po.itemDescription || 'Purchase order'),
          amount: Number(po.totalAmount ?? 0),
          nextStep: wf.nextStep,
          withRole: wf.withRole,
          targetView: wf.nextStep === 'Receive goods' ? 'receiving' : 'purchasing',
          isOwnTask: isOwn,
        };
        if (isOwn) own.push(row);
        else others.push(row);
      }
    }

    if (canAccessView(viewAsRole, 'quotations')) {
      for (const quote of quotationsList) {
        const qrn = String(quote.qrn ?? '');
        if (!qrn || pendingQrnSet.has(qrn)) continue;
        const approval = allApprovals.find((a) => a.qrn === qrn) ?? null;
        const wf = describeQuotationWorkflow(quote, approval);
        if (wf.nextStep === 'None' || !wf.withRole) continue;

        const isOwn =
          wf.label !== 'Needs approval' &&
          (wf.withRole === viewAsRole || viewAsRole === 'Sales');
        const row: OperationalDocumentRow = {
          key: `qtn-${qrn}`,
          docNumber: qrn,
          counterparty: String(quote.clientFacility || quote.clientName || 'Client not recorded'),
          item: String(quote.itemDescription || 'Sales quotation'),
          amount: Number(quote.totalPrice ?? quote.unitPrice ?? 0),
          nextStep: wf.nextStep,
          withRole: wf.withRole,
          targetView: 'quotations',
          isOwnTask: isOwn,
        };
        if (isOwn) own.push(row);
        else others.push(row);
      }
    }

    if (canAccessView(viewAsRole, 'rfp')) {
      for (const rfp of rfpList) {
        const rfpNo = String(rfp.rfpNo ?? '');
        if (!rfpNo || pendingQrnSet.has(rfpNo)) continue;
        const approval = allApprovals.find((a) => a.qrn === rfpNo) ?? null;
        const wf = describePaymentRequestWorkflow(rfp, approval);
        if (wf.nextStep === 'None' || !wf.withRole) continue;

        const isOwn = wf.label !== 'Needs approval' && wf.withRole === viewAsRole;
        const row: OperationalDocumentRow = {
          key: `rfp-${rfpNo}`,
          docNumber: rfpNo,
          counterparty: String(rfp.payee || 'Payee not recorded'),
          item: String(rfp.description || 'Payment request'),
          amount: Number(rfp.amount ?? 0),
          nextStep: wf.nextStep,
          withRole: wf.withRole,
          targetView: 'rfp',
          isOwnTask: isOwn,
        };
        if (isOwn) own.push(row);
        else others.push(row);
      }
    }

    return { otherTasks: own, inProgressWithOthers: others };
  }, [allApprovals, pendingQrnSet, poList, quotationsList, rfpList, vendorInvoices, viewAsRole]);

  const totalApprovalAmount = useMemo(
    () => enrichedApprovals.reduce((sum, row) => sum + row.amount, 0),
    [enrichedApprovals],
  );

  const receivableCount = useMemo(
    () => (canAccessView(viewAsRole, 'receiving') ? selectReceivablePurchaseOrders(poList).length : 0),
    [poList, viewAsRole],
  );
  const lowStockCount = canAccessView(viewAsRole, 'inventory') ? roleScopedData.criticalStock.length : 0;
  const openInvoiceCount = canAccessView(viewAsRole, 'soa') ? roleScopedData.openReceivables.length : 0;
  const qboCount = canUseOperation(viewAsRole, 'qbo') ? roleScopedData.queuedQboItems.length : 0;

  const canReject = (row: EnrichedApproval) =>
    canRejectApprovalStage(viewAsRole, row.nextStage, row.approval);

  const openReject = (row: EnrichedApproval) => {
    if (busyApprovalId || isLocked()) return;
    setRejectTarget(row);
    setIsRejectOpen(true);
  };

  // The table keeps the decided record as its choice, so no other row opens and no new button lands under the pointer.
  const settleDecision = (decidedId: string) =>
    finishDecision([decidedId, ...enrichedApprovals.map((item) => item.id)]);

  const handleApprove = async (row: EnrichedApproval, trigger: HTMLElement) => {
    if (busyApprovalId || isLocked()) return;
    setBusyApprovalId(row.id);
    try {
      const ok = await onApproveItem(row.id, row.nextStage);
      if (ok) settleDecision(row.id);
      else failDecision(trigger);
    } finally {
      setBusyApprovalId(null);
    }
  };

  const handleConfirmReject = async (): Promise<boolean> => {
    if (!rejectTarget || busyApprovalId) return false;
    const target = rejectTarget;
    setBusyApprovalId(target.id);
    try {
      const ok = await onRejectItem(target.id, target.nextStage);
      if (ok) settleDecision(target.id);
      return ok;
    } finally {
      setBusyApprovalId(null);
    }
  };

  const renderLink = (view: AppView, filters: ViewFilters, className: string, children: React.ReactNode) => (
    <a
      href={getViewHref(view, pathname, filters)}
      className={className}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onSelectView(view, filters);
      }}
    >
      {children}
    </a>
  );
  const renderRecordLink: WorkListProps['renderLink'] = (row, text, className) =>
    renderLink(row.targetView, findFilters(row.targetView, row.docNumber), className, text);

  const countClass = 'lh-tap underline-offset-4 hover:text-brand-blue hover:underline';
  const count = (value: number, text: string) => (
    <>
      <strong className="font-bold text-ink">{formatCount(value)}</strong> {text}
    </>
  );

  const stageColumn = (key: 'reviewer' | 'gm' | 'board', header: string): RecordColumn<EnrichedApproval> => ({
    key,
    header,
    cell: (row) => <StageCell cell={describeApprovalStageCell(key, row.approval, viewAsRole)} />,
    nowrap: true,
  });
  const approvalColumns: RecordColumn<EnrichedApproval>[] = [
    { key: 'number', header: 'Document', cell: (row) => row.qrn },
    { key: 'party', header: 'Vendor or payee', cell: (row) => row.counterparty },
    { key: 'amount', header: 'Amount', cell: (row) => <span className="font-semibold">{formatPeso(row.amount)}</span>, alignRight: true },
    { key: 'prepared', header: 'Prepared', cell: (row) => <ApprovedBy>{row.maker}</ApprovedBy>, nowrap: true, from: 1440 },
    stageColumn('reviewer', 'Reviewed'),
    stageColumn('gm', 'General Manager'),
    stageColumn('board', 'Board'),
    { key: 'submitted', header: 'Submitted', cell: (row) => row.submittedDate, nowrap: true, from: 1440 },
  ];

  return (
    <div className="space-y-6">
      {/* Page header + right-side quick counts */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 tabIndex={-1} className="lh-page-title focus:outline-none">
            {hasApprovalRole ? 'For your approval' : 'Your work'}
          </h1>
          {hasApprovalRole ? (
            <p className="mt-1 text-sm text-ink-muted">
              {enrichedApprovals.length > 0
                ? `${enrichedApprovals.length} ${enrichedApprovals.length === 1 ? 'document' : 'documents'}, ${formatPeso(totalApprovalAmount)} in total`
                : 'Nothing needs your approval.'}
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-muted">
              {otherTasks.length > 0
                ? `${otherTasks.length} ${otherTasks.length === 1 ? 'task' : 'tasks'} ready for your team`
                : 'No open tasks assigned to your role right now.'}
            </p>
          )}
        </div>

        {(receivableCount > 0 || lowStockCount > 0 || openInvoiceCount > 0 || qboCount > 0) && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted max-md:gap-y-0">
            {receivableCount > 0 &&
              renderLink('receiving', {}, countClass, count(receivableCount, `${receivableCount === 1 ? 'delivery' : 'deliveries'} to receive`))}
            {lowStockCount > 0 &&
              renderLink('inventory', { stock: 'low' }, countClass, count(lowStockCount, `${lowStockCount === 1 ? 'item' : 'items'} low on stock`))}
            {openInvoiceCount > 0 &&
              renderLink('soa', {}, countClass, count(openInvoiceCount, `open ${openInvoiceCount === 1 ? 'invoice' : 'invoices'}`))}
            {qboCount > 0 && onOpenQBOQueue && (
              <button
                type="button"
                onClick={onOpenQBOQueue}
                className={`${countClass} min-h-0 bg-transparent p-0`}
              >
                {count(qboCount, 'for QuickBooks')}
              </button>
            )}
          </div>
        )}
      </div>

      {hasApprovalRole && enrichedApprovals.length > 0 && (
        <section aria-label="Documents waiting for your approval">
          <RecordTable
            key={viewAsRole}
            caption="Documents waiting for your approval"
            rows={enrichedApprovals}
            allRows={enrichedApprovals}
            rowId={(row) => row.id}
            columns={approvalColumns}
            openFirst={() => true}
            hasFullCards
            emptyText="Nothing needs your approval."
            details={(row) => [
              { label: row.detailPrimaryLabel, value: row.detailPrimaryValue },
              row.shortageReason
                ? { label: 'Shortage exception', value: row.shortageReason }
                : { label: 'Document type', value: row.type },
              { label: row.detailSecondaryLabel, value: row.detailSecondaryValue },
            ]}
            actions={(row) => (
              <>
                {canReject(row) && (
                  <button type="button" disabled={busyApprovalId === row.id} onClick={() => openReject(row)} className="lh-btn-secondary">
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyApprovalId === row.id}
                  onClick={(event) => void handleApprove(row, event.currentTarget)}
                  className="lh-btn-primary"
                >
                  {busyApprovalId === row.id ? 'Saving…' : getApproveActionLabel(row.type)}
                </button>
              </>
            )}
          />
        </section>
      )}

      <WorkList title="Your other tasks" caption="Other documents assigned to your role" rows={otherTasks} renderLink={renderRecordLink} />
      <WorkList title="In progress with others" caption="Unfinished documents currently with other roles" rows={inProgressWithOthers} renderLink={renderRecordLink} hasOwner />

      <ConfirmDialog
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        title={`Reject ${rejectTarget?.qrn ?? 'this document'}?`}
        intro="This ends the approval. You cannot undo it here."
        confirmLabel="Reject"
        onConfirm={handleConfirmReject}
      />
    </div>
  );
};
