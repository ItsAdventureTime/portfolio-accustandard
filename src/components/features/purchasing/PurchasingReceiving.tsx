'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Search,
} from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { selectReceivablePurchaseOrders } from '@/lib/navigation';
import { useDecisionFocus } from '@/lib/useDecisionFocus';
import {
  canApproveApprovalStage,
  canRejectApprovalStage,
  getNextApprovalStage,
  type ApprovalRecord,
  type ApprovalStage,
  type PurchaseOrderRecord,
  type Role,
} from '@/lib/permissions';
import {
  describeApprovalSummary,
  describePurchaseOrderWorkflow,
  formatDate,
  formatPeso,
  hasRecordedVendorInvoice,
  parseDateTimestamp,
  type VendorInvoiceLike,
  type WorkflowTone,
} from '@/lib/workflow';

interface PurchasingReceivingProps {
  mode: 'purchasing' | 'receiving';
  poList: PurchaseOrderRecord[];
  approvalsList: readonly ApprovalRecord[];
  vendorInvoices: readonly VendorInvoiceLike[];
  viewAsRole: Role;
  onOpenAddPO: () => void;
  onOpenReceivingModal: (poId?: string) => void;
  onOpenVendorInvoiceModal?: (po?: PurchaseOrderRecord) => void;
  onOpenThreeWayMatchModal?: (po?: PurchaseOrderRecord) => void;
  onApproveItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
  onRejectItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
}

type SortKey = 'poNumber' | 'vendor' | 'ordered' | 'amount' | 'status';
type SortDir = 'asc' | 'desc';

const RECEIVE_ROLES = new Set<Role>(['Warehouse', 'Admin', 'General Manager']);
const INVOICE_ROLES = new Set<Role>(['Bookkeeper', 'Admin', 'General Manager']);

const STATUS_FILTER_OPTIONS = [
  'Needs approval',
  'Ready to receive',
  'Partly received',
  'Needs invoice',
  'Needs match',
  'Matched',
  'Rejected',
] as const;

function toneClass(tone: WorkflowTone): string {
  if (tone === 'waiting') return 'text-waiting';
  if (tone === 'done') return 'text-done';
  if (tone === 'problem') return 'text-problem';
  return 'text-ink-muted';
}

export const PurchasingReceiving: React.FC<PurchasingReceivingProps> = ({
  mode,
  poList,
  approvalsList,
  vendorInvoices,
  viewAsRole,
  onOpenAddPO,
  onOpenReceivingModal,
  onOpenVendorInvoiceModal,
  onOpenThreeWayMatchModal,
  onApproveItem,
  onRejectItem,
}) => {
  const [filterText, setFilterText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('ordered');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyApprovalId, setBusyApprovalId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{
    approvalId: string;
    rowId: string;
    poNumber: string;
    stage: ApprovalStage;
  } | null>(null);
  const { isLocked, finishDecision, failDecision } = useDecisionFocus(busyApprovalId !== null);

  const canReceive = RECEIVE_ROLES.has(viewAsRole);
  const canInvoiceOrMatch = INVOICE_ROLES.has(viewAsRole);

  useEffect(() => {
    setExpandedId(null);
  }, [mode, viewAsRole]);

  const enrichedOrders = useMemo(() => {
    return poList.map((po) => {
      const poNumber = String(po.poNumber ?? '');
      const approval = approvalsList.find((item) => item.qrn === poNumber) ?? null;
      const wf = describePurchaseOrderWorkflow(po, approval, vendorInvoices);
      const nextApprovalStage = approval ? getNextApprovalStage(approval) : null;
      const canActOnApproval = Boolean(
        approval?.id &&
          nextApprovalStage &&
          canApproveApprovalStage(viewAsRole, nextApprovalStage, approval),
      );
      const linkedInvoice = vendorInvoices.find((inv) => inv.poNumber === poNumber);
      const invoiceRecorded = hasRecordedVendorInvoice(po, vendorInvoices);
      const invoiceDisplay = linkedInvoice?.invoiceNumber
        ? String(linkedInvoice.invoiceNumber)
        : invoiceRecorded
          ? String(po.invoiceRef)
          : 'Not recorded';
      const rawDate = po.createdAt || po.orderDate;
      const orderedDate = formatDate(rawDate);
      const orderedTs = parseDateTimestamp(rawDate);

      return {
        po,
        id: String(po.id ?? poNumber),
        poNumber,
        vendorName: String(po.vendorName ?? ''),
        itemDescription: String(po.itemDescription ?? ''),
        sku: String(po.sku ?? ''),
        itemClass: String(po.itemClass ?? ''),
        poQty: Number(po.poQty ?? 0),
        rrQtyReceived: Number(po.rrQtyReceived ?? 0),
        totalAmount: Number(po.totalAmount ?? 0),
        shortageReason: po.shortageReason ? String(po.shortageReason) : null,
        orderedDate,
        orderedTs,
        approval,
        nextApprovalStage,
        canActOnApproval,
        wf,
        invoiceDisplay,
      };
    });
  }, [approvalsList, poList, vendorInvoices, viewAsRole]);

  const filteredAndSorted = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    const filtered = enrichedOrders.filter((row) => {
      if (statusFilter !== 'ALL' && row.wf.label !== statusFilter) return false;
      if (!query) return true;
      return (
        row.poNumber.toLowerCase().includes(query) ||
        row.vendorName.toLowerCase().includes(query) ||
        row.itemDescription.toLowerCase().includes(query) ||
        row.sku.toLowerCase().includes(query)
      );
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case 'poNumber':
          return a.poNumber.localeCompare(b.poNumber) * dir;
        case 'vendor':
          return a.vendorName.localeCompare(b.vendorName) * dir;
        case 'ordered':
          if (a.orderedTs !== b.orderedTs) return (a.orderedTs - b.orderedTs) * dir;
          return a.poNumber.localeCompare(b.poNumber) * dir;
        case 'amount':
          if (a.totalAmount !== b.totalAmount) return (a.totalAmount - b.totalAmount) * dir;
          return a.poNumber.localeCompare(b.poNumber) * dir;
        case 'status':
          return a.wf.label.localeCompare(b.wf.label) * dir;
      }
    });
  }, [enrichedOrders, filterText, sortDir, sortKey, statusFilter]);

  const effectiveExpandedId = useMemo(() => {
    if (filteredAndSorted.length === 0) return null;
    if (expandedId === '__none__') return null;
    if (expandedId) {
      return filteredAndSorted.some((row) => row.id === expandedId) ? expandedId : null;
    }
    return filteredAndSorted[0].id;
  }, [expandedId, filteredAndSorted]);

  const receivableOrders = useMemo(() => {
    const receivableSet = new Set(selectReceivablePurchaseOrders(poList).map((po) => String(po.id ?? po.poNumber)));
    return enrichedOrders.filter((row) => receivableSet.has(row.id));
  }, [enrichedOrders, poList]);

  const totalOrderAmount = useMemo(
    () => enrichedOrders.reduce((sum, row) => sum + row.totalAmount, 0),
    [enrichedOrders],
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'ordered' || key === 'amount' ? 'desc' : 'asc');
    }
  };

  // Keep the decided order selected. If a filter hides it, no other order opens.
  const settleDecision = (rowId: string) => {
    setExpandedId(rowId);
    finishDecision([rowId, ...filteredAndSorted.map((row) => row.id)]);
  };

  const handleApprove = async (
    approvalId: string,
    rowId: string,
    stage: ApprovalStage,
    trigger: HTMLElement,
  ) => {
    if (busyApprovalId || isLocked()) return;
    setBusyApprovalId(approvalId);
    try {
      const ok = await onApproveItem(approvalId, stage);
      if (ok) settleDecision(rowId);
      else failDecision(trigger);
    } finally {
      setBusyApprovalId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || busyApprovalId) return;
    setBusyApprovalId(rejectTarget.approvalId);
    try {
      const ok = await onRejectItem(rejectTarget.approvalId, rejectTarget.stage);
      setRejectTarget(null);
      if (ok) settleDecision(rejectTarget.rowId);
    } finally {
      setBusyApprovalId(null);
    }
  };

  const renderSortHeader = (key: SortKey, label: string, alignRight = false) => {
    const active = sortKey === key;
    return (
      <th
        scope="col"
        aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
        className={alignRight ? 'text-right' : undefined}
      >
        <button
          type="button"
          onClick={() => toggleSort(key)}
          className={`inline-flex min-h-[32px] items-center gap-1 bg-transparent p-0 font-semibold text-white hover:underline underline-offset-4 ${
            alignRight ? 'ml-auto' : ''
          }`}
        >
          <span>{label}</span>
          {active &&
            (sortDir === 'asc' ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ))}
        </button>
      </th>
    );
  };

  const renderNextStepCell = (row: (typeof enrichedOrders)[number]) => {
    if (row.canActOnApproval) {
      return (
        <button
          type="button"
          onClick={() => setExpandedId(row.id)}
          className="min-h-0 bg-transparent p-0 text-left font-semibold text-brand-blue underline underline-offset-4"
        >
          Review
        </button>
      );
    }
    if (row.wf.nextStep === 'Receive goods' && canReceive) {
      return (
        <button
          type="button"
          onClick={() => onOpenReceivingModal(row.id)}
          className="min-h-0 bg-transparent p-0 text-left font-semibold text-brand-blue underline underline-offset-4"
        >
          Receive
        </button>
      );
    }
    if (row.wf.nextStep === 'Record vendor invoice' && canInvoiceOrMatch && onOpenVendorInvoiceModal) {
      return (
        <button
          type="button"
          onClick={() => onOpenVendorInvoiceModal(row.po)}
          className="min-h-0 bg-transparent p-0 text-left font-semibold text-brand-blue underline underline-offset-4"
        >
          Record invoice
        </button>
      );
    }
    if (row.wf.nextStep === 'Match vendor invoice' && canInvoiceOrMatch && onOpenThreeWayMatchModal) {
      return (
        <button
          type="button"
          onClick={() => onOpenThreeWayMatchModal(row.po)}
          className="min-h-0 bg-transparent p-0 text-left font-semibold text-brand-blue underline underline-offset-4"
        >
          Match invoice
        </button>
      );
    }
    if (row.wf.nextStep === 'None') {
      return <span className="text-[13px] text-ink-muted">None</span>;
    }
    return <span className="text-[13px] text-ink">{row.wf.nextStep}</span>;
  };

  const renderRowDetailAction = (row: (typeof enrichedOrders)[number]) => {
    if (row.canActOnApproval && row.approval?.id && row.nextApprovalStage) {
      const approvalId = String(row.approval.id);
      const stage = row.nextApprovalStage;
      const isBusy = busyApprovalId === approvalId;
      return (
        <div className="flex items-center gap-2">
          {canRejectApprovalStage(viewAsRole, stage, row.approval) && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                if (busyApprovalId || isLocked()) return;
                setRejectTarget({ approvalId, rowId: row.id, poNumber: row.poNumber, stage });
              }}
              className="lh-btn-secondary"
            >
              Reject
            </button>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={(event) => void handleApprove(approvalId, row.id, stage, event.currentTarget)}
            className="lh-btn-primary"
          >
            {isBusy ? 'Saving…' : 'Approve PO'}
          </button>
        </div>
      );
    }
    if (row.wf.nextStep === 'Receive goods' && canReceive) {
      return (
        <button
          type="button"
          onClick={() => onOpenReceivingModal(row.id)}
          className="lh-btn-primary"
        >
          Receive goods
        </button>
      );
    }
    if (row.wf.nextStep === 'Record vendor invoice' && canInvoiceOrMatch && onOpenVendorInvoiceModal) {
      return (
        <button
          type="button"
          onClick={() => onOpenVendorInvoiceModal(row.po)}
          className="lh-btn-primary"
        >
          Record invoice
        </button>
      );
    }
    if (row.wf.nextStep === 'Match vendor invoice' && canInvoiceOrMatch && onOpenThreeWayMatchModal) {
      return (
        <button
          type="button"
          onClick={() => onOpenThreeWayMatchModal(row.po)}
          className="lh-btn-primary"
        >
          Match invoice
        </button>
      );
    }
    return null;
  };

  if (mode === 'receiving') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 tabIndex={-1} className="lh-page-title focus:outline-none">
              Receiving
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {receivableOrders.length > 0
                ? `${receivableOrders.length} ${receivableOrders.length === 1 ? 'order' : 'orders'} ready for delivery`
                : 'No approved orders are waiting for delivery.'}
            </p>
          </div>
          {canReceive && receivableOrders.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenReceivingModal(receivableOrders[0].id)}
              className="lh-btn-primary self-start sm:self-auto"
            >
              Enter receiving report
            </button>
          )}
        </div>

        {receivableOrders.length === 0 ? (
          <div className="border border-line bg-canvas-tint px-5 py-6 text-sm text-ink">
            No approved orders are waiting for delivery.
          </div>
        ) : (
          <>
            <div className="lh-table-frame hidden lg:block">
              <table className="lh-table">
                <caption className="sr-only">Approved purchase orders ready to receive</caption>
                <thead>
                  <tr>
                    <th scope="col">PO number</th>
                    <th scope="col">Vendor</th>
                    <th scope="col">Item</th>
                    <th scope="col" className="text-right">Ordered</th>
                    <th scope="col" className="text-right">Received</th>
                    <th scope="col" className="text-right">Remaining</th>
                    <th scope="col">Status</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {receivableOrders.map((row) => {
                    const remaining = Math.max(0, row.poQty - row.rrQtyReceived);
                    return (
                      <tr key={row.id}>
                        <td className="whitespace-nowrap font-semibold text-brand-blue">
                          {row.poNumber}
                        </td>
                        <td>{row.vendorName}</td>
                        <td className="min-[1440px]:max-w-[260px] min-[1440px]:truncate">{row.itemDescription}</td>
                        <td className="whitespace-nowrap text-right tabular-nums">{row.poQty}</td>
                        <td className="whitespace-nowrap text-right tabular-nums">{row.rrQtyReceived}</td>
                        <td className="whitespace-nowrap text-right font-semibold tabular-nums">{remaining}</td>
                        <td className={`whitespace-nowrap font-semibold ${toneClass(row.wf.tone)}`}>
                          {row.wf.label}
                        </td>
                        <td className="whitespace-nowrap">
                          {canReceive ? (
                            <button
                              type="button"
                              onClick={() => onOpenReceivingModal(row.id)}
                              className="min-h-0 bg-transparent p-0 text-left font-semibold text-brand-blue underline underline-offset-4"
                            >
                              Receive
                            </button>
                          ) : (
                            <span className="text-[13px] text-ink-muted">Warehouse receives</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-2 lg:hidden">
              {receivableOrders.map((row) => {
                const remaining = Math.max(0, row.poQty - row.rrQtyReceived);
                return (
                  <article key={row.id} className="border border-brand-navy bg-canvas">
                    <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2.5 text-[15px] font-semibold text-white">
                      <span>{row.poNumber}</span>
                      <span>{row.wf.label}</span>
                    </div>
                    <div className="p-3.5 text-[15px]">
                      <p className="font-semibold text-ink">{row.vendorName}</p>
                      <p className="mt-0.5 text-sm text-ink-muted">{row.itemDescription}</p>
                      <dl className="mt-2.5 grid grid-cols-[120px_1fr] gap-y-1 text-sm tabular-nums">
                        <dt className="text-ink-muted">Ordered</dt>
                        <dd className="text-ink">{row.poQty}</dd>
                        <dt className="text-ink-muted">Received</dt>
                        <dd className="text-ink">{row.rrQtyReceived}</dd>
                        <dt className="text-ink-muted">Remaining</dt>
                        <dd className="font-semibold text-ink">{remaining}</dd>
                      </dl>
                    </div>
                    {canReceive && (
                      <div className="flex border-t border-line p-3">
                        <button
                          type="button"
                          onClick={() => onOpenReceivingModal(row.id)}
                          className="lh-btn-primary min-h-[44px] flex-1"
                        >
                          Receive
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}

        <p className="text-sm text-ink-muted">
          You cannot receive more than the approved quantity. Order, receipt and invoice must agree before payment.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Page header + actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 tabIndex={-1} className="lh-page-title focus:outline-none">
            Purchase orders
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {enrichedOrders.length} {enrichedOrders.length === 1 ? 'order' : 'orders'},{' '}
            {formatPeso(totalOrderAmount)} in total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canReceive && (
            <button
              type="button"
              onClick={() => onOpenReceivingModal()}
              className="lh-btn-secondary"
            >
              Enter receiving report
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAddPO}
            className="lh-btn-primary"
          >
            Create purchase order
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex w-full items-center sm:w-[300px]">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filterText}
            onChange={(event) => setFilterText(event.target.value)}
            placeholder="Filter by number, vendor, item, SKU"
            aria-label="Filter purchase orders by number, vendor, item, or SKU"
            className="h-9 w-full rounded-[3px] border border-line-control bg-canvas pl-9 pr-3 text-sm text-ink"
          />
        </div>

        <select
          aria-label="Filter purchase orders by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-9 rounded-[3px] border border-line-control bg-canvas px-3 text-sm text-ink"
        >
          <option value="ALL">All statuses</option>
          {STATUS_FILTER_OPTIONS.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>

        <p role="status" aria-live="polite" className="ml-auto text-sm text-ink-muted tabular-nums">
          {filteredAndSorted.length} of {enrichedOrders.length}
        </p>
      </div>

      {/* Empty filter state */}
      {filteredAndSorted.length === 0 ? (
        <div className="flex flex-col items-start gap-3 border border-line bg-canvas-tint px-5 py-6 text-sm text-ink">
          <p>
            {enrichedOrders.length === 0
              ? 'No purchase orders have been created yet.'
              : 'No purchase orders match your current filters.'}
          </p>
          {(filterText.trim() !== '' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setFilterText('');
                setStatusFilter('ALL');
              }}
              className="lh-btn-secondary"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Table (from 1024px) */}
          <div className="lh-table-frame hidden lg:block">
            <table className="lh-table">
              <caption className="sr-only">Purchase orders</caption>
              <thead>
                <tr>
                  {renderSortHeader('poNumber', 'PO number')}
                  {renderSortHeader('vendor', 'Vendor')}
                  <th scope="col" className="hidden min-[1440px]:table-cell">Item</th>
                  {renderSortHeader('ordered', 'Ordered')}
                  <th scope="col" className="text-right">Received</th>
                  {renderSortHeader('amount', 'Amount', true)}
                  {renderSortHeader('status', 'Status')}
                  <th scope="col">Next step</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSorted.map((row) => {
                  const isExpanded = effectiveExpandedId === row.id;
                  const detailId = `po-detail-${row.id}`;
                  const skuAndClass = [row.sku, row.itemClass].filter(Boolean).join(', ') || 'Not recorded';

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
                            <span>{row.poNumber}</span>
                          </button>
                        </td>
                        <td className="min-[1440px]:whitespace-nowrap">{row.vendorName}</td>
                        <td className="hidden max-w-[230px] truncate min-[1440px]:table-cell">{row.itemDescription}</td>
                        <td className="whitespace-nowrap">{row.orderedDate}</td>
                        <td className="whitespace-nowrap text-right tabular-nums">
                          {row.rrQtyReceived} of {row.poQty}
                        </td>
                        <td className="whitespace-nowrap text-right font-semibold tabular-nums">
                          {formatPeso(row.totalAmount)}
                        </td>
                        <td className={`font-semibold min-[1440px]:whitespace-nowrap ${toneClass(row.wf.tone)}`}>
                          {row.wf.label}
                        </td>
                        <td className="min-[1440px]:whitespace-nowrap">{renderNextStepCell(row)}</td>
                      </tr>
                      {isExpanded && (
                        <tr id={detailId} className="lh-row-detail">
                          <td colSpan={8}>
                            <div
                              className="lh-detail"
                              style={{ '--detail-columns': '1fr 1fr 1fr 1.2fr auto' } as React.CSSProperties}
                            >
                              <div className="min-[1440px]:hidden">
                                <p className="text-[13px] text-ink-muted">Item</p>
                                <p className="font-semibold text-ink">{row.itemDescription}</p>
                              </div>
                              <div>
                                <p className="text-[13px] text-ink-muted">SKU and class</p>
                                <p className="font-semibold text-ink">{skuAndClass}</p>
                              </div>
                              <div>
                                <p className="text-[13px] text-ink-muted">Shortage exception</p>
                                <p className="font-semibold text-ink">{row.shortageReason || 'None'}</p>
                              </div>
                              <div>
                                <p className="text-[13px] text-ink-muted">Vendor invoice</p>
                                <p className="font-semibold text-ink">{row.invoiceDisplay}</p>
                              </div>
                              <div>
                                <p className="text-[13px] text-ink-muted">Approval</p>
                                <p className="font-semibold text-ink">
                                  {describeApprovalSummary(row.approval)}
                                </p>
                              </div>
                              <div className="lh-detail-actions">{renderRowDetailAction(row)}</div>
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
            {filteredAndSorted.map((row) => {
              const skuAndClass = [row.sku, row.itemClass].filter(Boolean).join(', ') || 'Not recorded';
              const actionEl = renderRowDetailAction(row);
              return (
                <article key={row.id} className="border border-brand-navy bg-canvas">
                  <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2.5 text-[15px] font-semibold text-white">
                    <span data-record-focus={row.id} tabIndex={-1}>{row.poNumber}</span>
                    <span>{row.orderedDate}</span>
                  </div>
                  <div className="p-3.5 text-[15px]">
                    <p className="font-semibold text-ink">{row.vendorName}</p>
                    <p className="mt-0.5 text-xl font-bold leading-7 text-ink tabular-nums">
                      {formatPeso(row.totalAmount)}
                    </p>
                    <dl className="mt-2.5 grid grid-cols-[120px_1fr] gap-y-1 text-sm">
                      <dt className="text-ink-muted">Item</dt>
                      <dd className="text-ink">{row.itemDescription}</dd>
                      <dt className="text-ink-muted">Received</dt>
                      <dd className="text-ink tabular-nums">
                        {row.rrQtyReceived} of {row.poQty}
                      </dd>
                      <dt className="text-ink-muted">Status</dt>
                      <dd className={`font-semibold ${toneClass(row.wf.tone)}`}>{row.wf.label}</dd>
                      <dt className="text-ink-muted">SKU and class</dt>
                      <dd className="text-ink">{skuAndClass}</dd>
                      {row.shortageReason && (
                        <>
                          <dt className="text-ink-muted">Shortage</dt>
                          <dd className="text-ink">{row.shortageReason}</dd>
                        </>
                      )}
                      <dt className="text-ink-muted">Vendor invoice</dt>
                      <dd className="text-ink">{row.invoiceDisplay}</dd>
                      <dt className="text-ink-muted">Approval</dt>
                      <dd className="text-ink">{describeApprovalSummary(row.approval)}</dd>
                      <dt className="text-ink-muted">Next step</dt>
                      <dd className="text-ink">{row.wf.nextStep}</dd>
                    </dl>
                  </div>
                  {actionEl && (
                    <div className="border-t border-line p-3">{actionEl}</div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      <p className="text-sm text-ink-muted">
        You cannot receive more than the approved quantity. Order, receipt and invoice must agree before payment.
      </p>

      {/* Reject confirmation modal */}
      <AccessibleModal
        isOpen={Boolean(rejectTarget)}
        onClose={() => {
          if (!busyApprovalId) setRejectTarget(null);
        }}
        title={rejectTarget ? `Reject ${rejectTarget.poNumber}?` : 'Reject purchase order'}
        description={
          rejectTarget
            ? `Reject ${rejectTarget.poNumber}? This ends its approval. You cannot undo it here.`
            : undefined
        }
        size="sm"
        dialogRole="alertdialog"
      >
        {rejectTarget && (
          <div className="modal-panel">
            <div className="modal-header">
              <h2>Reject {rejectTarget.poNumber}?</h2>
            </div>
            <div className="modal-body">
              <p className="text-sm text-ink">
                Reject {rejectTarget.poNumber}? This ends its approval. You cannot undo it here.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                disabled={busyApprovalId === rejectTarget.approvalId}
                onClick={() => setRejectTarget(null)}
                className="lh-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyApprovalId === rejectTarget.approvalId}
                onClick={() => void handleConfirmReject()}
                className="lh-btn-danger"
              >
                {busyApprovalId === rejectTarget.approvalId ? 'Rejecting…' : 'Reject'}
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
};
