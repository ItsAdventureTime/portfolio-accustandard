'use client';

import React, { useState } from 'react';
import {
  ExternalLink,
  Eye,
  FileText,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { RoleActionCenter } from '@/components/features/overview/RoleActionCenter';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { StatusTick, type TickState } from '@/components/common/StatusTick';
import {
  canApproveApprovalStage,
  getNextApprovalStage,
  type ApprovalRecord,
  type ApprovalStage,
  type Role,
  type RoleScopedDashboardData,
  type ReviewablePurchaseOrder,
} from '@/lib/permissions';

interface ExecutiveOverviewProps {
  approvalsList: readonly ApprovalRecord[];
  reviewablePOItems: readonly ReviewablePurchaseOrder[];
  roleScopedData: RoleScopedDashboardData;
  viewAsRole: Role;
  onApproveItem: (id: string, stage: ApprovalStage) => void;
  onSelectTab: (tabKey: string) => void;
  onOpenQBOQueue?: () => void;
  onOpenCreateQuotationModal?: () => void;
}

const stageLabel: Record<ApprovalStage, string> = {
  reviewer: 'Reviewer',
  gm: 'GM',
  board: 'Board',
};

const getApprovalStatus = (item: any) => {
  if (item.type === 'Sales Quotation' && item.gmStatus === 'APPROVED') return 'Awaiting client acceptance';
  if (item.boardStatus === 'APPROVED' || item.boardStatus === 'NOT_REQUIRED') return 'Approved';
  if (item.gmStatus === 'APPROVED') return 'Pending';
  if (item.reviewerStatus === 'APPROVED') return 'Pending';
  return 'Pending';
};

const approvalTickState = (status: string): TickState => (
  status === 'Approved' ? 'agreed' : 'pending'
);

const stageTickState = (status: unknown): TickState => {
  const value = String(status ?? '').toUpperCase();
  if (value === 'APPROVED') return 'agreed';
  if (value === 'NOT_REQUIRED') return 'not_required';
  if (value === 'REJECTED') return 'rejected';
  return 'pending';
};

const statusStyles = (status: string) => status === 'Approved'
  ? 'badge-status-approved'
  : 'badge-status-pending';

const formatDate = (value: unknown) => {
  if (!value) return '—';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US');
};

const formatCurrency = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '—';
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return `₱${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
};

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  approvalsList,
  reviewablePOItems,
  roleScopedData,
  viewAsRole,
  onApproveItem,
  onSelectTab,
  onOpenQBOQueue,
  onOpenCreateQuotationModal,
}) => {
  const [selectedDocModal, setSelectedDocModal] = useState<any | null>(null);

  const recentQueue = reviewablePOItems;
  const selectedStage = selectedDocModal ? getNextApprovalStage(selectedDocModal) : null;
  const selectedStageCanApprove = selectedDocModal?.approvalId && selectedStage
    ? canApproveApprovalStage(viewAsRole, selectedStage, selectedDocModal)
    : false;

  const reviewApprovals = () => {
    const firstActionable = recentQueue.find((item) => {
      const nextStage = getNextApprovalStage(item);
      return Boolean(item.approvalId) && nextStage && canApproveApprovalStage(viewAsRole, nextStage, item);
    });
    if (firstActionable) {
      setSelectedDocModal(firstActionable);
      return;
    }
    document.getElementById('approval-activity-table')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const getVendor = (item: any) => item.vendorName || item.ownerRole || item.maker || '—';

  const getDate = (item: any) => formatDate(item.orderDate || item.createdAt || item.date || item.quotationDate);

  return (
    <div className="space-y-7">
      <RoleActionCenter
        viewAsRole={viewAsRole}
        roleScopedData={roleScopedData}
        onSelectTab={onSelectTab}
        onOpenApprovals={reviewApprovals}
        onOpenQBOQueue={onOpenQBOQueue}
        onOpenCreateQuotationModal={onOpenCreateQuotationModal}
      />

      <section id="approval-activity-table" tabIndex={-1} aria-labelledby="approval-table-title" className="record-sheet overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-ink-3">
        <div className="flex flex-col justify-between gap-3 border-b border-rule/80 px-5 py-5 sm:flex-row sm:items-end sm:px-6">
          <div>
            <h2 id="approval-table-title" className="text-xl font-semibold tracking-[-0.02em] text-ink">Reviewable purchase orders</h2>
            <p className="mt-1 text-sm text-ink-2">{approvalsList.length} pending approval items; purchase orders assigned to the active demo role appear below.</p>
          </div>
          <span className="w-fit border border-rule bg-paper-2 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-ink-2">{recentQueue.length} {recentQueue.length === 1 ? 'record' : 'records'}</span>
        </div>
        <div className="table-responsive-wrapper">
          <table className="wayfinding-grid w-full min-w-[760px] border-collapse text-left">
            <caption className="sr-only">Reviewable purchase orders and approval status</caption>
            <thead className="border-b border-rule bg-paper-2 text-sm text-ink">
              <tr>
                <th scope="col" className="tick-gutter-cell"><span className="sr-only">Status mark</span></th>
                <th scope="col">PO number <span className="ml-1 text-ink-4">↕</span></th>
                <th scope="col">Vendor</th>
                <th scope="col">Amount (PHP)</th>
                <th scope="col">Date <span className="ml-1 text-ink-4">↕</span></th>
                <th scope="col">Status <span className="ml-1 inline-flex align-middle text-ink-4"><ShieldCheck className="h-4 w-4" /></span></th>
              </tr>
            </thead>
            <tbody className="text-sm text-ink">
              {recentQueue.map((item) => {
                const nextStage = getNextApprovalStage(item);
                const status = getApprovalStatus(item);
                const canApprove = Boolean(item.approvalId) && nextStage ? canApproveApprovalStage(viewAsRole, nextStage, item) : false;
                return (
                  <tr key={item.id} className="border-b border-rule last:border-b-0">
                    <td className="tick-gutter-cell">
                      <StatusTick state={approvalTickState(status)} />
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium">{item.qrn || '—'}</span>
                        <button type="button" onClick={() => setSelectedDocModal(item)} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm text-ink-3 transition hover:bg-paper-3 hover:text-ink" aria-label={`Inspect ${item.qrn || 'document'}`}>
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                    <td>{getVendor(item)}</td>
                    <td className="font-mono font-medium tabular-nums">{formatCurrency(item.totalAmount)}</td>
                    <td className="text-ink-2">{getDate(item)}</td>
                    <td>
                      {canApprove && nextStage ? (
                        <button type="button" onClick={() => onApproveItem(item.id, nextStage)} className={`inline-flex min-h-[44px] items-center rounded-sm border px-3 py-1 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-ledger focus-visible:ring-offset-2 ${statusStyles(status)}`}>
                          {status}
                          <span className="sr-only">, approve {stageLabel[nextStage]}</span>
                        </button>
                      ) : (
                        <span className={`inline-flex min-h-[36px] items-center rounded-sm border px-3 py-1 text-sm font-medium ${statusStyles(status)}`}>{status}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {recentQueue.length === 0 && <p className="p-6 text-sm text-ink-3">No approval activity is available yet.</p>}
      </section>

      <AccessibleModal
        isOpen={Boolean(selectedDocModal)}
        onClose={() => setSelectedDocModal(null)}
        title={selectedDocModal ? `Document inspector: ${selectedDocModal.qrn}` : 'Document inspector'}
        description={selectedDocModal ? `${selectedDocModal.type} · Originator: ${selectedDocModal.maker}` : undefined}
        size="lg"
        contentClassName="text-ink"
      >
          {selectedDocModal && <div className="modal-panel space-y-6 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
              <div className="flex items-center gap-3"><div className="rounded-sm bg-ledger-soft p-3 text-ledger-deep"><FileText className="h-5 w-5" /></div><div><h2 className="text-base font-semibold sm:text-lg">Document inspector: {selectedDocModal.qrn}</h2><p className="text-xs text-ink-3 sm:text-sm">{selectedDocModal.type} · Originator: {selectedDocModal.maker}</p></div></div>
              <button type="button" onClick={() => setSelectedDocModal(null)} aria-label="Close document inspector" className="modal-close"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid gap-4 rounded-sm border border-rule bg-paper-2 p-4 text-sm sm:grid-cols-2"><div><span className="block font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Document type</span><span className="font-medium text-ink">{selectedDocModal.type}</span></div><div><span className="block font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Total transaction value</span><span className="font-mono text-lg font-semibold text-ink">{formatCurrency(selectedDocModal.totalAmount)}</span></div><div><span className="block font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Maker / originator</span><span className="font-medium text-ink">{selectedDocModal.maker || '—'}</span></div><div><span className="block font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Current status</span><span className="flex items-center gap-2 font-medium text-ink"><StatusTick state={approvalTickState(getApprovalStatus(selectedDocModal))} />{getApprovalStatus(selectedDocModal)}</span></div></div>
            <div className="space-y-3 border-t border-rule pt-4"><span className="block font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink-2">COSO approval timeline</span><div className="cos-grid">{(['Maker', 'Reviewer', 'GM', 'Board'] as const).map((label, index) => { const status = index === 0 ? 'APPROVED' : index === 1 ? selectedDocModal.reviewerStatus : index === 2 ? selectedDocModal.gmStatus : selectedDocModal.type === 'Sales Quotation' ? 'NOT_REQUIRED' : selectedDocModal.boardStatus; const tickState = stageTickState(status); return <div key={label} className="cos-stage" data-state={tickState === 'not_required' ? 'pending' : tickState}><div className="flex items-center justify-between gap-2"><StatusTick state={tickState} /><span className="font-mono text-[11px] text-ink-3">{String(index + 1).padStart(2, '0')}</span></div><p className="text-sm font-medium text-ink">{label}</p><p className="font-mono text-xs font-medium text-ink-2">{status}</p></div>; })}</div></div>
            <div className="flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap gap-2">{selectedStage && selectedStageCanApprove && <button type="button" onClick={() => { onApproveItem(selectedDocModal.approvalId, selectedStage); setSelectedDocModal(null); }} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-ledger-deep bg-ledger-deep px-4 py-2.5 text-sm font-medium text-paper transition hover:border-ledger hover:bg-ledger"><ShieldCheck className="h-4 w-4" /> Approve {stageLabel[selectedStage]}</button>}{selectedStage && !selectedStageCanApprove && <span className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-rule bg-paper-3 px-4 py-2.5 text-sm font-medium text-ink-3"><Lock className="h-4 w-4" /> {stageLabel[selectedStage]} action locked for {viewAsRole}</span>}<button type="button" onClick={() => { const targetTab = selectedDocModal.type.includes('Quotation') ? 'quotations' : selectedDocModal.type.includes('Purchase') ? 'purchasing' : 'rfp'; setSelectedDocModal(null); onSelectTab(targetTab); }} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-paper-2"><ExternalLink className="h-4 w-4" /> Open module</button></div><button type="button" onClick={() => setSelectedDocModal(null)} className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-rule-strong bg-paper-2 px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-paper-3">Close inspector</button></div>
          </div>}
      </AccessibleModal>
    </div>
  );
};
