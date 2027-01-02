'use client';

import React, { useMemo, useState } from 'react';
import { ApprovalPath } from '@/components/common/ApprovalPath';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FilterBar, FilterSelect, LinkButton, PageHeader, RecordTable, type RecordColumn } from '@/components/common/RecordTable';
import { ProductDrawing } from '@/components/illustrations/ProductDrawing';
import { selectReceivablePurchaseOrders } from '@/lib/navigation';
import { useDecisionFocus } from '@/lib/useDecisionFocus';
import { useSearchText, useUrlChoice } from '@/lib/useUrlState';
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
  formatCount,
  formatDate,
  formatPeso,
  hasRecordedVendorInvoice,
  parseDateTimestamp,
  type VendorInvoiceLike,
} from '@/lib/workflow';

interface PurchasingReceivingProps {
  mode: 'purchasing' | 'receiving';
  poList: PurchaseOrderRecord[];
  approvalsList: readonly ApprovalRecord[];
  vendorInvoices: readonly VendorInvoiceLike[];
  viewAsRole: Role;
  onOpenAddPO: () => void;
  onOpenReceivingModal: (poId?: string) => void;
  onOpenVendorInvoiceModal: (po: PurchaseOrderRecord) => void;
  onOpenThreeWayMatchModal: (po: PurchaseOrderRecord) => void;
  onApproveItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
  onRejectItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
}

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
  const [filterText, setFilterText] = useSearchText();
  const [statusFilter, setStatusFilter] = useUrlChoice<string>('status', 'all', ['all', ...STATUS_FILTER_OPTIONS]);
  const [busyApprovalId, setBusyApprovalId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{
    approvalId: string;
    rowId: string;
    poNumber: string;
    stage: ApprovalStage;
  } | null>(null);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const { isLocked, finishDecision, failDecision } = useDecisionFocus(busyApprovalId !== null);

  const canReceive = RECEIVE_ROLES.has(viewAsRole);
  const canInvoiceOrMatch = INVOICE_ROLES.has(viewAsRole);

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

  type Order = (typeof enrichedOrders)[number];

  const query = filterText.trim().toLowerCase();
  const shownOrders = enrichedOrders.filter(
    (row) =>
      (statusFilter === 'all' || row.wf.label === statusFilter) &&
      (!query || [row.poNumber, row.vendorName, row.itemDescription, row.sku].some((value) => value.toLowerCase().includes(query))),
  );
  const clearFilters = () => {
    setFilterText('');
    setStatusFilter('all');
  };

  const receivableOrders = useMemo(() => {
    const receivableSet = new Set(selectReceivablePurchaseOrders(poList).map((po) => String(po.id ?? po.poNumber)));
    return enrichedOrders.filter((row) => receivableSet.has(row.id));
  }, [enrichedOrders, poList]);

  const totalOrderAmount = useMemo(
    () => enrichedOrders.reduce((sum, row) => sum + row.totalAmount, 0),
    [enrichedOrders],
  );

  const settleDecision = (rowId: string) => finishDecision([rowId, ...shownOrders.map((row) => row.id)]);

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

  const handleConfirmReject = async (): Promise<boolean> => {
    if (!rejectTarget || busyApprovalId) return false;
    setBusyApprovalId(rejectTarget.approvalId);
    try {
      const ok = await onRejectItem(rejectTarget.approvalId, rejectTarget.stage);
      if (ok) settleDecision(rejectTarget.rowId);
      return ok;
    } finally {
      setBusyApprovalId(null);
    }
  };

  /** What this person can do next with an order. Everyone else sees who has it. */
  const getNextAction = (row: Order): { link: string; button: string; run: () => void } | null => {
    if (row.wf.nextStep === 'Receive goods' && canReceive) {
      return { link: 'Receive', button: 'Receive goods', run: () => onOpenReceivingModal(row.id) };
    }
    if (row.wf.nextStep === 'Record vendor invoice' && canInvoiceOrMatch) {
      return { link: 'Record invoice', button: 'Record invoice', run: () => onOpenVendorInvoiceModal(row.po) };
    }
    if (row.wf.nextStep === 'Match vendor invoice' && canInvoiceOrMatch) {
      return { link: 'Match invoice', button: 'Match invoice', run: () => onOpenThreeWayMatchModal(row.po) };
    }
    return null;
  };

  const renderRowDetailAction = (row: Order) => {
    if (row.canActOnApproval && row.approval?.id && row.nextApprovalStage) {
      const approvalId = String(row.approval.id);
      const stage = row.nextApprovalStage;
      const isBusy = busyApprovalId === approvalId;
      return (
        <>
          {canRejectApprovalStage(viewAsRole, stage, row.approval) && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                if (busyApprovalId || isLocked()) return;
                setRejectTarget({ approvalId, rowId: row.id, poNumber: row.poNumber, stage });
                setIsRejectOpen(true);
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
        </>
      );
    }
    const action = getNextAction(row);
    return action ? <button type="button" onClick={action.run} className="lh-btn-primary">{action.button}</button> : null;
  };

  const rule = (
    <p className="text-sm text-ink-muted">
      You cannot receive more than the approved quantity. Order, receipt and invoice must agree before payment.
    </p>
  );
  const describeStatus = (row: Order) => row.wf;
  const skuAndClass = (row: Order) => [row.sku, row.itemClass].filter(Boolean).join(', ') || 'Not recorded';

  if (mode === 'receiving') {
    const columns: RecordColumn<Order>[] = [
      { key: 'number', header: 'PO number', cell: (row) => row.poNumber, sortValue: (row) => row.poNumber },
      {
        key: 'item',
        header: 'Item and vendor',
        cell: (row) => (
          <>
            {row.itemDescription}
            <span className="block text-ink-muted">{row.vendorName}</span>
          </>
        ),
        sortValue: (row) => row.itemDescription,
      },
      { key: 'received', header: 'Received', cell: (row) => `${formatCount(row.rrQtyReceived)} of ${formatCount(row.poQty)}`, alignRight: true },
      {
        key: 'remaining',
        header: 'Remaining',
        cell: (row) => <span className="font-semibold">{formatCount(Math.max(0, row.poQty - row.rrQtyReceived))}</span>,
        sortValue: (row) => row.poQty - row.rrQtyReceived,
        alignRight: true,
      },
    ];

    return (
      <div className="space-y-4">
        <PageHeader
          title="Receiving"
          summary={
            receivableOrders.length > 0
              ? `${receivableOrders.length} ${receivableOrders.length === 1 ? 'order' : 'orders'} to receive`
              : 'The warehouse is up to date.'
          }
        >
          {canReceive && receivableOrders.length > 0 && (
            <button type="button" onClick={() => onOpenReceivingModal(receivableOrders[0].id)} className="lh-btn-primary">
              Enter receiving report
            </button>
          )}
        </PageHeader>

        <RecordTable
          caption="Approved purchase orders ready to receive"
          picture={(row) => <ProductDrawing sku={row.sku} />}
          rows={receivableOrders}
          allRows={receivableOrders}
          rowId={(row) => row.id}
          columns={columns}
          status={describeStatus}
          openFirst={() => canReceive}
          emptyText="No approved orders are waiting for delivery."
          details={(row) => [
            { label: 'SKU and class', value: skuAndClass(row) },
            { label: 'Ordered', value: row.orderedDate },
            ...(row.shortageReason ? [{ label: 'Shortage exception', value: row.shortageReason }] : []),
          ]}
          actions={(row) =>
            canReceive ? (
              <button type="button" onClick={() => onOpenReceivingModal(row.id)} className="lh-btn-primary">Receive goods</button>
            ) : null
          }
        />
        {rule}
      </div>
    );
  }

  const columns: RecordColumn<Order>[] = [
    { key: 'number', header: 'PO number', cell: (row) => row.poNumber, sortValue: (row) => row.poNumber },
    { key: 'vendor', header: 'Vendor', cell: (row) => row.vendorName, sortValue: (row) => row.vendorName },
    { key: 'item', header: 'Item', cell: (row) => row.itemDescription, sortValue: (row) => row.itemDescription, from: 1536, inCard: true },
    { key: 'ordered', header: 'Ordered', cell: (row) => row.orderedDate, sortValue: (row) => row.orderedTs, nowrap: true },
    { key: 'received', header: 'Received', cell: (row) => `${formatCount(row.rrQtyReceived)} of ${formatCount(row.poQty)}`, alignRight: true, from: 1440, inCard: true },
    {
      key: 'amount',
      header: 'Amount',
      cell: (row) => <span className="font-semibold">{formatPeso(row.totalAmount)}</span>,
      sortValue: (row) => row.totalAmount,
      alignRight: true,
    },
    {
      key: 'next',
      header: 'Next step',
      cell: (row, open) => {
        const action = getNextAction(row);
        if (row.canActOnApproval) return <LinkButton onClick={open}>Review</LinkButton>;
        return action ? <LinkButton onClick={action.run}>{action.link}</LinkButton> : <span className="xl:whitespace-nowrap">{row.wf.nextStep}</span>;
      },
      cardCell: (row) => row.wf.nextStep,
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Purchase orders"
        summary={`${enrichedOrders.length} ${enrichedOrders.length === 1 ? 'order' : 'orders'}, ${formatPeso(totalOrderAmount)} in total`}
      >
        {canReceive && (
          <button type="button" onClick={() => onOpenReceivingModal()} className="lh-btn-secondary">Enter receiving report</button>
        )}
        <button type="button" onClick={onOpenAddPO} className="lh-btn-primary">Create purchase order</button>
      </PageHeader>

      <FilterBar
        searchLabel="Search number, vendor, item, or SKU"
        searchText={filterText}
        onSearchChange={setFilterText}
        shown={shownOrders.length}
        total={enrichedOrders.length}
        onClear={query || statusFilter !== 'all' ? clearFilters : undefined}
      >
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[['all', 'All statuses'], ...STATUS_FILTER_OPTIONS.map((label) => [label, label] as const)]}
        />
      </FilterBar>

      <RecordTable
        key={viewAsRole}
        caption="Purchase orders"
        picture={(row) => <ProductDrawing sku={row.sku} />}
        rows={shownOrders}
        allRows={enrichedOrders}
        rowId={(row) => row.id}
        columns={columns}
        status={describeStatus}
        initialSort={{ key: 'ordered', direction: 'desc' }}
        openFirst={(row) => row.canActOnApproval || getNextAction(row) !== null}
        emptyText={enrichedOrders.length === 0 ? 'No purchase orders have been created yet.' : 'No purchase orders match these filters.'}
        onClearFilters={enrichedOrders.length === 0 ? undefined : clearFilters}
        details={(row) => [
          { label: 'SKU and class', value: skuAndClass(row) },
          ...(row.shortageReason ? [{ label: 'Shortage exception', value: row.shortageReason }] : []),
          { label: 'Vendor invoice', value: row.invoiceDisplay },
          { label: 'Approval', value: row.approval ? <ApprovalPath approval={row.approval} viewAsRole={viewAsRole} /> : describeApprovalSummary(row.approval) },
        ]}
        actions={renderRowDetailAction}
      />
      {rule}

      <ConfirmDialog
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        title={`Reject ${rejectTarget?.poNumber ?? 'this document'}?`}
        intro="This ends the approval. You cannot undo it here."
        confirmLabel="Reject"
        onConfirm={handleConfirmReject}
      />
    </div>
  );
};
