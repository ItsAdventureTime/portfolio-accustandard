'use client';

import React, { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { StockShelf } from '@/components/common/StockShelf';
import {
  canAccessView,
  findFilters,
  getViewHref,
  selectReceivablePurchaseOrders,
  type AppView,
  type ViewFilters,
} from '@/lib/navigation';
import { findSku, groupShelfProducts } from '@/lib/stock';
import { useDecisionFocus } from '@/lib/useDecisionFocus';
import { ApprovalList, type PendingApproval } from './ApprovalList';
import {
  canApproveApprovalStage,
  canRejectApprovalStage,
  canUseOperation,
  getNextApprovalStage,
  type ApprovalRecord,
  type ApprovalStage,
  type InventoryRecord,
  type PurchaseOrderRecord,
  type Role,
  type RoleScopedDashboardData,
} from '@/lib/permissions';
import {
  describePaymentRequestWorkflow,
  describePurchaseOrderWorkflow,
  describeQuotationWorkflow,
  formatCount,
  formatDate,
  formatPeso,
  parseDateTimestamp,
  type PaymentRequestLike,
  type QuotationLike,
  type VendorInvoiceLike,
} from '@/lib/workflow';

interface ExecutiveOverviewProps {
  approvalsList: readonly ApprovalRecord[];
  allApprovals: readonly ApprovalRecord[];
  poList: readonly PurchaseOrderRecord[];
  rfpList: readonly PaymentRequestLike[];
  quotationsList: readonly QuotationLike[];
  vendorInvoices: readonly VendorInvoiceLike[];
  inventoryList: readonly InventoryRecord[];
  roleScopedData: RoleScopedDashboardData;
  viewAsRole: Role;
  pathname: string;
  onApproveItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
  onRejectItem: (id: string, stage: ApprovalStage) => Promise<boolean>;
  onSelectView: (view: AppView, filters?: ViewFilters) => void;
  onOpenQBOQueue?: () => void;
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

/** The products on the dashboard shelf: one row on a wide screen. */
const SHELF_PRODUCTS = 8;

const SMALL_NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

function describeDecisions(count: number): string {
  if (count === 0) return 'Nothing needs your decision';
  return `${SMALL_NUMBERS[count] ?? formatCount(count)} ${count === 1 ? 'document needs' : 'documents need'} your decision`;
}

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
    <section aria-label={title} className="space-y-3">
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
      <ul className="lh-panel lg:hidden">
        {rows.map((row) => (
          <li key={row.key} className="border-b border-line px-4 py-2.5 text-sm text-ink last:border-b-0">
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
  inventoryList,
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
  const [rejectTarget, setRejectTarget] = useState<PendingApproval | null>(null);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const { isLocked, finishDecision, failDecision } = useDecisionFocus(busyApprovalId !== null);

  const enrichedApprovals = useMemo<PendingApproval[]>(() => {
    const rows: PendingApproval[] = [];

    for (const item of approvalsList) {
      const nextStage = getNextApprovalStage(item);
      if (!nextStage || !canApproveApprovalStage(viewAsRole, nextStage, item)) continue;
      const qrn = String(item.qrn ?? '');
      const type = String(item.type ?? 'Document');
      const amount = Number(item.totalAmount ?? 0);
      const addRow = (rawDate: unknown, recordAmount: unknown, row: Pick<PendingApproval, 'counterparty' | 'subject' | 'sku' | 'facts'>) =>
        rows.push({
          ...row,
          facts: [...row.facts, { label: 'Submitted', value: formatDate(rawDate) }],
          id: String(item.id ?? item.qrn ?? ''),
          qrn,
          type,
          amount: Number.isFinite(amount) ? amount : Number(recordAmount ?? 0),
          submittedDate: formatDate(rawDate),
          submittedTs: parseDateTimestamp(rawDate),
          nextStage,
          approval: item,
        });

      if (type === 'Purchase Order') {
        const po = poList.find((entry) => entry.poNumber === qrn);
        const ordered = Number(po?.poQty ?? 0);
        addRow(item.createdAt || po?.createdAt || po?.orderDate, po?.totalAmount, {
          counterparty: String(po?.vendorName || 'Vendor not recorded'),
          subject: String(po?.itemDescription ?? 'Purchase order item'),
          sku: po?.sku ? String(po.sku) : undefined,
          facts: [
            { label: 'Ordered', value: `${formatCount(ordered)} ${ordered === 1 ? 'unit' : 'units'}` },
            ...(po?.shortageReason ? [{ label: 'Shortage exception', value: String(po.shortageReason) }] : []),
            { label: 'Received', value: `${formatCount(po?.rrQtyReceived)} of ${formatCount(ordered)}` },
          ],
        });
      } else if (type === 'Request for Payment') {
        const rfp = rfpList.find((entry) => entry.rfpNo === qrn);
        addRow(item.createdAt || rfp?.createdAt, rfp?.amount, {
          counterparty: String(rfp?.payee || 'Payee not recorded'),
          subject: String(rfp?.description || 'Payment request'),
          facts: [
            { label: 'Document type', value: 'Payment request' },
            { label: 'Expense account', value: String(rfp?.glAccount || 'Not recorded') },
          ],
        });
      } else {
        const quote = quotationsList.find((entry) => entry.qrn === qrn);
        const items = (quote?.items ?? []) as any[];
        const lines: any[] = items.length > 0 ? items : [{ description: quote?.itemDescription ?? 'Sales quotation', quantity: quote?.quantity }];
        const [firstLine] = lines;
        addRow(item.createdAt || quote?.quotationDate, quote?.totalPrice, {
          counterparty: String(quote?.clientFacility || quote?.clientName || 'Client not recorded'),
          subject: lines.length > 1 ? `${firstLine.description}, and ${lines.length - 1} more` : String(firstLine.description),
          sku: findSku(inventoryList, firstLine.description),
          facts: [
            {
              label: lines.length > 1 ? 'Items' : 'Item',
              value: lines
                .map((line) => `${line.description}, ${formatCount(Number(line.quantity) || 1)} ${Number(line.quantity) > 1 ? 'units' : 'unit'}`)
                .join('; '),
            },
            { label: 'Client contact', value: String(quote?.clientName || 'Not recorded') },
          ],
        });
      }
    }

    return rows.sort((a, b) => {
      if (a.submittedTs !== b.submittedTs) return a.submittedTs - b.submittedTs;
      return a.qrn.localeCompare(b.qrn);
    });
  }, [approvalsList, inventoryList, poList, quotationsList, rfpList, viewAsRole]);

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

  const hasSummary = !hasApprovalRole || enrichedApprovals.length > 0;

  const canReject = (row: PendingApproval) =>
    canRejectApprovalStage(viewAsRole, row.nextStage, row.approval);

  const openReject = (row: PendingApproval) => {
    if (busyApprovalId || isLocked()) return;
    setRejectTarget(row);
    setIsRejectOpen(true);
  };

  // The table keeps the decided record as its choice, so no other row opens and no new button lands under the pointer.
  const settleDecision = (decidedId: string) =>
    finishDecision([decidedId, ...enrichedApprovals.map((item) => item.id)]);

  const handleApprove = async (row: PendingApproval, trigger: HTMLElement) => {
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

  const hasShelf = canAccessView(viewAsRole, 'inventory') && inventoryList.length > 0;
  const shelfProducts = useMemo(() => groupShelfProducts(inventoryList).slice(0, SHELF_PRODUCTS), [inventoryList]);

  return (
    <div className="space-y-8">
            <div className="space-y-2">
        <div>
          <h1 tabIndex={-1} className="lh-page-title focus:outline-none">
            {hasApprovalRole ? describeDecisions(enrichedApprovals.length) : 'Your work'}
          </h1>
        </div>

        {(hasSummary || receivableCount > 0 || lowStockCount > 0 || openInvoiceCount > 0 || qboCount > 0) && (
          <div className="flex flex-wrap items-center gap-x-7 gap-y-1 text-[15px] text-ink-muted max-md:gap-y-0">
            {hasApprovalRole && enrichedApprovals.length > 0 && (
              <p className="max-md:w-full"><strong className="font-bold text-ink">{formatPeso(totalApprovalAmount)}</strong> in total</p>
            )}
            {!hasApprovalRole && (
              <p className="max-md:w-full">
                {otherTasks.length > 0
                  ? count(otherTasks.length, `${otherTasks.length === 1 ? 'task' : 'tasks'} ready for your team`)
                  : 'No open tasks assigned to your role right now.'}
              </p>
            )}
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
        <ApprovalList
          key={viewAsRole}
          rows={enrichedApprovals}
          viewAsRole={viewAsRole}
          busyId={busyApprovalId}
          canReject={canReject}
          onApprove={(row, trigger) => void handleApprove(row, trigger)}
          onReject={openReject}
        />
      )}

      <WorkList
        title={hasApprovalRole && enrichedApprovals.length > 0 ? 'Your other tasks' : 'Ready for you'}
        caption="Documents assigned to your role"
        rows={otherTasks}
        renderLink={renderRecordLink}
      />

      {hasShelf && (
        <section aria-labelledby="shelf-title" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="shelf-title" className="lh-section-title">On the shelf</h2>
            {renderLink('inventory', {}, 'lh-tap text-sm font-semibold text-brand-blue underline underline-offset-4', 'Open inventory')}
          </div>
          <StockShelf
            label="Products that need attention first"
            products={shelfProducts}
            renderLink={(product, className, name) => renderLink('inventory', findFilters('inventory', product.sku), className, name)}
          />
        </section>
      )}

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
