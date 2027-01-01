'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import {
  canAccessView,
  getViewHref,
  selectReceivablePurchaseOrders,
  type AppView,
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
  onSelectView: (view: AppView) => void;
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

function renderStageCell(cell: StageCellDisplay) {
  if (cell.kind === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[13px] text-ink">
        <Check className="h-4 w-4 shrink-0 text-done" aria-hidden="true" />
        <span>{cell.text}</span>
      </span>
    );
  }
  if (cell.kind === 'yours') {
    return (
      <span className="whitespace-nowrap text-[13px] font-bold text-brand-blue">
        {cell.text}
      </span>
    );
  }
  if (cell.kind === 'rejected') {
    return (
      <span className="whitespace-nowrap text-[13px] font-semibold text-problem">
        {cell.text}
      </span>
    );
  }
  return (
    <span className="whitespace-nowrap text-[13px] text-ink-muted">
      {cell.text}
    </span>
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

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyApprovalId, setBusyApprovalId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<EnrichedApproval | null>(null);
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
          detailPrimaryValue: poQty > 0 ? `${desc}, ${poQty} units` : desc,
          shortageReason: po?.shortageReason ? String(po.shortageReason) : null,
          detailSecondaryLabel: 'Received',
          detailSecondaryValue: poQty > 0 ? `${rrQty} of ${poQty}` : '0 of 0',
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
        const qty = Number(quote?.quantity ?? 1);
        const desc = String(quote?.itemDescription ?? 'Sales quotation');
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
          detailPrimaryValue: `${desc}, ${qty} ${qty === 1 ? 'unit' : 'units'}`,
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

  const effectiveExpandedId = useMemo(() => {
    if (enrichedApprovals.length === 0) return null;
    if (expandedId === '__none__') return null;
    if (expandedId && enrichedApprovals.some((row) => row.id === expandedId)) {
      return expandedId;
    }
    return enrichedApprovals[0].id;
  }, [enrichedApprovals, expandedId]);

  useEffect(() => {
    setExpandedId(null);
  }, [viewAsRole]);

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
  };

  // Keep every row closed after a decision, so no new button lands under the pointer.
  const settleDecision = (decidedId: string) => {
    setExpandedId('__none__');
    finishDecision([decidedId, ...enrichedApprovals.map((item) => item.id)]);
  };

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

  const handleConfirmReject = async () => {
    if (!rejectTarget || busyApprovalId) return;
    const target = rejectTarget;
    setBusyApprovalId(target.id);
    try {
      const ok = await onRejectItem(target.id, target.nextStage);
      setRejectTarget(null);
      if (ok) settleDecision(target.id);
    } finally {
      setBusyApprovalId(null);
    }
  };

  const handleFactLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, view: AppView) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onSelectView(view);
  };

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
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            {receivableCount > 0 && (
              <a
                href={getViewHref('receiving', pathname)}
                onClick={(event) => handleFactLinkClick(event, 'receiving')}
                className="hover:text-brand-blue hover:underline underline-offset-4"
              >
                <strong className="font-bold text-ink">{receivableCount}</strong>{' '}
                {receivableCount === 1 ? 'delivery' : 'deliveries'} to receive
              </a>
            )}
            {lowStockCount > 0 && (
              <a
                href={getViewHref('inventory', pathname)}
                onClick={(event) => handleFactLinkClick(event, 'inventory')}
                className="hover:text-brand-blue hover:underline underline-offset-4"
              >
                <strong className="font-bold text-ink">{lowStockCount}</strong>{' '}
                {lowStockCount === 1 ? 'item' : 'items'} low on stock
              </a>
            )}
            {openInvoiceCount > 0 && (
              <a
                href={getViewHref('soa', pathname)}
                onClick={(event) => handleFactLinkClick(event, 'soa')}
                className="hover:text-brand-blue hover:underline underline-offset-4"
              >
                <strong className="font-bold text-ink">{openInvoiceCount}</strong>{' '}
                open {openInvoiceCount === 1 ? 'invoice' : 'invoices'}
              </a>
            )}
            {qboCount > 0 && onOpenQBOQueue && (
              <button
                type="button"
                onClick={onOpenQBOQueue}
                className="min-h-0 bg-transparent p-0 text-sm text-ink-muted hover:text-brand-blue hover:underline underline-offset-4"
              >
                <strong className="font-bold text-ink">{qboCount}</strong> for QuickBooks
              </button>
            )}
          </div>
        )}
      </div>

      {/* Approval table (from 1024px) and cards (below 1024px) */}
      {hasApprovalRole && enrichedApprovals.length > 0 && (
        <section aria-label="Documents waiting for your approval">
          <div className="lh-table-frame hidden lg:block">
            <table className="lh-table">
              <caption className="sr-only">Documents waiting for your approval</caption>
              <thead>
                <tr>
                  <th scope="col">Document</th>
                  <th scope="col">Supplier or payee</th>
                  <th scope="col" className="text-right">Amount</th>
                  <th scope="col" className="hidden min-[1440px]:table-cell">Prepared</th>
                  <th scope="col">Reviewed</th>
                  <th scope="col">General Manager</th>
                  <th scope="col">Board</th>
                  <th scope="col" className="hidden min-[1440px]:table-cell">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {enrichedApprovals.map((row) => {
                  const isExpanded = effectiveExpandedId === row.id;
                  const detailId = `approval-detail-${row.id}`;
                  const isBusy = busyApprovalId === row.id;
                  const reviewedCell = describeApprovalStageCell('reviewer', row.approval, viewAsRole);
                  const gmCell = describeApprovalStageCell('gm', row.approval, viewAsRole);
                  const boardCell = describeApprovalStageCell('board', row.approval, viewAsRole);

                  return (
                    <React.Fragment key={row.id}>
                      <tr className={isExpanded ? 'lh-row-selected' : undefined}>
                        <td className="whitespace-nowrap">
                          <button
                            data-record-focus={row.id}
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={detailId}
                            onClick={() => setExpandedId(isExpanded ? '__none__' : row.id)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 bg-transparent p-0 text-left font-semibold text-brand-blue hover:underline underline-offset-4"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>{row.qrn}</span>
                          </button>
                        </td>
                        <td>{row.counterparty}</td>
                        <td className="whitespace-nowrap text-right font-semibold tabular-nums">
                          {formatPeso(row.amount)}
                        </td>
                        <td className="hidden whitespace-nowrap text-[13px] min-[1440px]:table-cell">
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-4 w-4 shrink-0 text-done" aria-hidden="true" />
                            <span>{row.maker}</span>
                          </span>
                        </td>
                        <td>{renderStageCell(reviewedCell)}</td>
                        <td>{renderStageCell(gmCell)}</td>
                        <td>{renderStageCell(boardCell)}</td>
                        <td className="hidden whitespace-nowrap min-[1440px]:table-cell">{row.submittedDate}</td>
                      </tr>
                      {isExpanded && (
                        <tr id={detailId} className="lh-row-detail">
                          <td colSpan={8}>
                            <div
                              className="lh-detail"
                              style={{ '--detail-columns': '1.25fr 1fr 1fr auto' } as React.CSSProperties}
                            >
                              <div>
                                <p className="text-[13px] text-ink-muted">{row.detailPrimaryLabel}</p>
                                <p className="font-semibold text-ink">{row.detailPrimaryValue}</p>
                              </div>
                              <div>
                                {row.shortageReason ? (
                                  <>
                                    <p className="text-[13px] text-ink-muted">Shortage exception</p>
                                    <p className="font-semibold text-ink">{row.shortageReason}</p>
                                  </>
                                ) : (
                                  <>
                                    <p className="text-[13px] text-ink-muted">Document type</p>
                                    <p className="font-semibold text-ink">{row.type}</p>
                                  </>
                                )}
                              </div>
                              <div>
                                <p className="text-[13px] text-ink-muted">{row.detailSecondaryLabel}</p>
                                <p className="font-semibold text-ink">{row.detailSecondaryValue}</p>
                              </div>
                              <div className="min-[1440px]:hidden">
                                <p className="text-[13px] text-ink-muted">Prepared</p>
                                <p className="font-semibold text-ink">{row.maker}</p>
                              </div>
                              <div className="min-[1440px]:hidden">
                                <p className="text-[13px] text-ink-muted">Submitted</p>
                                <p className="font-semibold text-ink">{row.submittedDate}</p>
                              </div>
                              <div className="lh-detail-actions flex items-center gap-2">
                                {canReject(row) && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => openReject(row)}
                                    className="lh-btn-secondary"
                                  >
                                    Reject
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={(event) => void handleApprove(row, event.currentTarget)}
                                  className="lh-btn-primary"
                                >
                                  {isBusy ? 'Saving…' : getApproveActionLabel(row.type)}
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Cards (below 1024px) */}
          <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-2 lg:hidden">
            {enrichedApprovals.map((row) => {
              const isBusy = busyApprovalId === row.id;
              const reviewedCell = describeApprovalStageCell('reviewer', row.approval, viewAsRole);
              const gmCell = describeApprovalStageCell('gm', row.approval, viewAsRole);
              const boardCell = describeApprovalStageCell('board', row.approval, viewAsRole);
              return (
                <article key={row.id} className="border border-brand-navy bg-canvas">
                  <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2.5 text-[15px] font-semibold text-white">
                    <span data-record-focus={row.id} tabIndex={-1}>{row.qrn}</span>
                    <span>{row.submittedDate}</span>
                  </div>
                  <div className="p-3.5 text-[15px]">
                    <p className="font-semibold text-ink">{row.counterparty}</p>
                    <p className="mt-0.5 text-xl font-bold leading-7 text-ink tabular-nums">
                      {formatPeso(row.amount)}
                    </p>
                    <dl className="mt-2.5 grid grid-cols-[124px_1fr] gap-y-1 text-[14px]">
                      <dt className="text-ink-muted">Prepared</dt>
                      <dd className="text-ink">{row.maker}</dd>
                      <dt className="text-ink-muted">Reviewed</dt>
                      <dd>{renderStageCell(reviewedCell)}</dd>
                      <dt className="text-ink-muted">General Manager</dt>
                      <dd>{renderStageCell(gmCell)}</dd>
                      {row.type !== 'Sales Quotation' && (
                        <>
                          <dt className="text-ink-muted">Board</dt>
                          <dd>{renderStageCell(boardCell)}</dd>
                        </>
                      )}
                      <dt className="text-ink-muted">{row.detailPrimaryLabel}</dt>
                      <dd className="text-ink">{row.detailPrimaryValue}</dd>
                      {row.shortageReason && (
                        <>
                          <dt className="text-ink-muted">Shortage</dt>
                          <dd className="text-ink">{row.shortageReason}</dd>
                        </>
                      )}
                    </dl>
                  </div>
                  <div className="flex gap-2.5 border-t border-line p-3">
                    {canReject(row) && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openReject(row)}
                        className="lh-btn-secondary min-h-[44px] px-4"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(event) => void handleApprove(row, event.currentTarget)}
                      className="lh-btn-primary min-h-[44px] flex-1"
                    >
                      {isBusy ? 'Saving…' : getApproveActionLabel(row.type)}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Your other tasks (hidden when empty) */}
      {otherTasks.length > 0 && (
        <section aria-labelledby="other-tasks-heading" className="space-y-2.5">
          <h2 id="other-tasks-heading" className="lh-section-title">
            Your other tasks
          </h2>
          <div className="lh-table-frame hidden lg:block">
            <table className="lh-table">
              <caption className="sr-only">Other documents assigned to your role</caption>
              <thead>
                <tr>
                  <th scope="col">Document</th>
                  <th scope="col">Supplier or client</th>
                  <th scope="col">Item</th>
                  <th scope="col" className="text-right">Amount</th>
                  <th scope="col">Next step</th>
                </tr>
              </thead>
              <tbody>
                {otherTasks.map((row) => (
                  <tr key={row.key}>
                    <td className="whitespace-nowrap">
                      <a
                        href={getViewHref(row.targetView, pathname)}
                        onClick={(event) => handleFactLinkClick(event, row.targetView)}
                        className="font-semibold text-brand-blue hover:underline underline-offset-4"
                      >
                        {row.docNumber}
                      </a>
                    </td>
                    <td>{row.counterparty}</td>
                    <td className="min-[1440px]:max-w-[300px] min-[1440px]:truncate">{row.item}</td>
                    <td className="whitespace-nowrap text-right font-semibold tabular-nums">
                      {formatPeso(row.amount)}
                    </td>
                    <td className="whitespace-nowrap">
                      <a
                        href={getViewHref(row.targetView, pathname)}
                        onClick={(event) => handleFactLinkClick(event, row.targetView)}
                        className="font-semibold text-brand-blue underline underline-offset-4"
                      >
                        {row.nextStep}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 lg:hidden">
            {otherTasks.map((row) => (
              <article key={row.key} className="border border-brand-navy bg-canvas">
                <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2 text-[15px] font-semibold text-white">
                  <span>{row.docNumber}</span>
                  <span>{formatPeso(row.amount)}</span>
                </div>
                <div className="space-y-1 p-3.5 text-[15px]">
                  <p className="font-semibold text-ink">{row.counterparty}</p>
                  <p className="text-sm text-ink-muted">{row.item}</p>
                  <p className="pt-1 text-sm">
                    <a
                      href={getViewHref(row.targetView, pathname)}
                      onClick={(event) => handleFactLinkClick(event, row.targetView)}
                      className="font-semibold text-brand-blue underline underline-offset-4"
                    >
                      {row.nextStep}
                    </a>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* In progress with others */}
      {inProgressWithOthers.length > 0 && (
        <section aria-labelledby="in-progress-heading" className="space-y-2.5">
          <h2 id="in-progress-heading" className="lh-section-title">
            In progress with others
          </h2>
          <div className="lh-table-frame hidden lg:block">
            <table className="lh-table">
              <caption className="sr-only">Unfinished documents currently with other roles</caption>
              <thead>
                <tr>
                  <th scope="col">Document</th>
                  <th scope="col">Supplier or client</th>
                  <th scope="col">Item</th>
                  <th scope="col" className="text-right">Amount</th>
                  <th scope="col">Next step</th>
                  <th scope="col">With</th>
                </tr>
              </thead>
              <tbody>
                {inProgressWithOthers.map((row) => (
                  <tr key={row.key}>
                    <td className="whitespace-nowrap">
                      <a
                        href={getViewHref(row.targetView, pathname)}
                        onClick={(event) => handleFactLinkClick(event, row.targetView)}
                        className="font-semibold text-brand-blue hover:underline underline-offset-4"
                      >
                        {row.docNumber}
                      </a>
                    </td>
                    <td>{row.counterparty}</td>
                    <td className="min-[1440px]:max-w-[300px] min-[1440px]:truncate">{row.item}</td>
                    <td className="whitespace-nowrap text-right font-semibold tabular-nums">
                      {formatPeso(row.amount)}
                    </td>
                    <td className="min-[1440px]:whitespace-nowrap">{row.nextStep}</td>
                    <td className="min-[1440px]:whitespace-nowrap">{row.withRole}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 lg:hidden">
            {inProgressWithOthers.map((row) => (
              <article key={row.key} className="border border-brand-navy bg-canvas">
                <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2 text-[15px] font-semibold text-white">
                  <a
                    href={getViewHref(row.targetView, pathname)}
                    onClick={(event) => handleFactLinkClick(event, row.targetView)}
                    className="text-white underline-offset-4 hover:underline"
                  >
                    {row.docNumber}
                  </a>
                  <span>{formatPeso(row.amount)}</span>
                </div>
                <div className="p-3.5 text-[15px]">
                  <p className="font-semibold text-ink">{row.counterparty}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">{row.item}</p>
                  <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1 text-sm">
                    <dt className="text-ink-muted">Next step</dt>
                    <dd className="text-ink">{row.nextStep}</dd>
                    <dt className="text-ink-muted">With</dt>
                    <dd className="text-ink">{row.withRole}</dd>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Reject confirmation modal */}
      <AccessibleModal
        isOpen={Boolean(rejectTarget)}
        onClose={() => {
          if (!busyApprovalId) setRejectTarget(null);
        }}
        title={rejectTarget ? `Reject ${rejectTarget.qrn}?` : 'Reject document'}
        description={
          rejectTarget
            ? `Reject ${rejectTarget.qrn}? This ends its approval. You cannot undo it here.`
            : undefined
        }
        size="sm"
        dialogRole="alertdialog"
      >
        {rejectTarget && (
          <div className="modal-panel">
            <div className="modal-header">
              <h2>Reject {rejectTarget.qrn}?</h2>
            </div>
            <div className="modal-body">
              <p className="text-sm text-ink">
                Reject {rejectTarget.qrn}? This ends its approval. You cannot undo it here.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                disabled={busyApprovalId === rejectTarget.id}
                onClick={() => setRejectTarget(null)}
                className="lh-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyApprovalId === rejectTarget.id}
                onClick={() => void handleConfirmReject()}
                className="lh-btn-danger"
              >
                {busyApprovalId === rejectTarget.id ? 'Rejecting…' : 'Reject'}
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
};
