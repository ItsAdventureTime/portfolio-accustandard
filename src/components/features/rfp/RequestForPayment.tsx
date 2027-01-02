'use client';

import React, { useMemo, useState } from 'react';
import { ApprovalPath } from '@/components/common/ApprovalPath';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field } from '@/components/common/Field';
import { FilterBar, FilterSelect, PageHeader, RecordTable, type RecordColumn } from '@/components/common/RecordTable';
import type { ApprovalRecord, Role } from '@/lib/permissions';
import { useSearchText, useUrlChoice } from '@/lib/useUrlState';
import {
  describeApprovalSummary,
  describePaymentRequestWorkflow,
  formatDate,
  formatPeso,
  parseDateTimestamp,
} from '@/lib/workflow';

const RELEASE_STATUSES = new Set(['APPROVED', 'APPROVED_BOARD', 'PENDING_BANK_RELEASING']);

interface RequestForPaymentProps {
  rfpList: any[];
  approvalsList: readonly ApprovalRecord[];
  viewAsRole: Role;
  onOpenAddRFP: () => void;
  onReleaseRFP: (id: string, bank: string, refNo: string) => Promise<boolean>;
}

const accountName = (value: unknown) => String(value ?? '').replace(/^\d+\s*-\s*/, '') || 'Not recorded';

function ReleaseForm({ rfp, onClose, onRelease }: { rfp: any; onClose: () => void; onRelease: RequestForPaymentProps['onReleaseRFP'] }) {
  const [bank, setBank] = useState('');
  const [reference, setReference] = useState('');
  return (
    <StepForm
      steps={['Release']}
      submitLabel="Release payment"
      onClose={onClose}
      validate={() => (bank.trim() && reference.trim() ? null : 'Enter the bank and the check or transfer number.')}
      onSubmit={() => onRelease(String(rfp.id), bank.trim(), reference.trim())}
    >
      {() => (
        <>
          <FactList facts={[{ label: 'Payee', value: rfp.payee }, { label: 'Amount', value: formatPeso(rfp.amount) }]} />
          <Field label="Bank that pays">
            <input className="lh-input" value={bank} onChange={(event) => setBank(event.target.value)} placeholder="First Islands Commercial Bank" />
          </Field>
          <Field label="Check or transfer number">
            <input className="lh-input" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="FICB-TRF-22118" />
          </Field>
        </>
      )}
    </StepForm>
  );
}

export const RequestForPayment: React.FC<RequestForPaymentProps> = ({ rfpList, approvalsList, viewAsRole, onOpenAddRFP, onReleaseRFP }) => {
  const [searchText, setSearchText] = useSearchText();
  const [statusParam, setStatusFilter] = useUrlChoice<string>('status', 'all');
  const [releasing, setReleasing] = useState<any | null>(null);
  const [isReleaseOpen, setIsReleaseOpen] = useState(false);

  const requests = useMemo(
    () =>
      rfpList.map((rfp) => {
        const approval = approvalsList.find((item) => item.qrn === rfp.rfpNo) ?? null;
        const workflow = describePaymentRequestWorkflow(rfp, approval);
        return {
          ...rfp,
          approval,
          workflow,
          canRelease: RELEASE_STATUSES.has(String(rfp.status ?? '').toUpperCase()) && workflow.nextStep === 'Release payment',
        };
      }),
    [approvalsList, rfpList],
  );

  const statuses = [...new Set(requests.map((rfp) => rfp.workflow.label))].sort();
  const statusFilter = statuses.includes(statusParam) ? statusParam : 'all';
  const clearFilters = () => {
    setSearchText('');
    setStatusFilter('all');
  };
  const query = searchText.trim().toLowerCase();
  const shown = requests.filter(
    (rfp) =>
      (statusFilter === 'all' || rfp.workflow.label === statusFilter) &&
      (!query || [rfp.rfpNo, rfp.payee, rfp.description, rfp.glAccount].some((value) => String(value ?? '').toLowerCase().includes(query))),
  );
  const ready = requests.filter((rfp) => rfp.canRelease);
  const readyTotal = ready.reduce((sum, rfp) => sum + Number(rfp.amount || 0), 0);

  const columns: RecordColumn<any>[] = [
    { key: 'number', header: 'Request', cell: (rfp) => rfp.rfpNo, sortValue: (rfp) => rfp.rfpNo },
    { key: 'payee', header: 'Payee', cell: (rfp) => rfp.payee, sortValue: (rfp) => rfp.payee },
    { key: 'purpose', header: 'Purpose', cell: (rfp) => rfp.description, from: 1440 },
    { key: 'date', header: 'Requested', cell: (rfp) => formatDate(rfp.createdAt), sortValue: (rfp) => parseDateTimestamp(rfp.createdAt), nowrap: true },
    { key: 'amount', header: 'Amount', cell: (rfp) => <span className="font-semibold">{formatPeso(rfp.amount)}</span>, sortValue: (rfp) => Number(rfp.amount), alignRight: true },
    { key: 'next', header: 'Next step', cell: (rfp) => rfp.workflow.nextStep },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Payment requests"
        summary={
          ready.length > 0
            ? `${ready.length} approved ${ready.length === 1 ? 'request is' : 'requests are'} ready to pay, ${formatPeso(readyTotal)} in total.`
            : 'No approved requests are waiting for payment.'
        }
      >
        <button type="button" className="lh-btn-primary" onClick={onOpenAddRFP}>New payment request</button>
      </PageHeader>

      <FilterBar searchLabel="Search request, payee, or purpose" searchText={searchText} onSearchChange={setSearchText} shown={shown.length} total={requests.length} onClear={query || statusFilter !== 'all' ? clearFilters : undefined}>
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={[['all', 'All statuses'], ...statuses.map((label) => [label, label] as const)]} />
      </FilterBar>

      <RecordTable
        caption="Payment requests"
        rows={shown}
        allRows={requests}
        rowId={(rfp) => String(rfp.id)}
        columns={columns}
        status={(rfp) => rfp.workflow}
        initialSort={{ key: 'date', direction: 'desc' }}
        openFirst={(rfp) => rfp.canRelease}
        emptyText={requests.length === 0 ? 'No payment requests are recorded yet.' : 'No payment requests match these filters.'}
        onClearFilters={requests.length === 0 ? undefined : clearFilters}
        details={(rfp) => [
          { label: 'Expense account', value: accountName(rfp.glAccount) },
          { label: 'Requested by', value: rfp.requestedBy || 'Not recorded' },
          { label: 'Approval', value: rfp.approval ? <ApprovalPath approval={rfp.approval} viewAsRole={viewAsRole} /> : describeApprovalSummary(rfp.approval) },
          ...(rfp.releasedAt
            ? [
                { label: 'Paid on', value: formatDate(rfp.releasedAt) },
                { label: 'Paid through', value: [rfp.releasedBank, rfp.releasedRefNo].filter(Boolean).join(', ') },
              ]
            : []),
        ]}
        actions={(rfp) =>
          rfp.canRelease ? (
            <button type="button" className="lh-btn-primary" onClick={() => { setReleasing(rfp); setIsReleaseOpen(true); }}>
              Release payment
            </button>
          ) : null
        }
      />

      <p className="text-sm text-ink-muted">A payment can only be released after every required approval. Approve or reject requests on the Dashboard.</p>

      <DialogFrame
        isOpen={isReleaseOpen}
        onClose={() => setIsReleaseOpen(false)}
        title="Release payment"
        intro={`Record how ${releasing?.rfpNo ?? 'this request'} was paid. This marks the request as paid and does not move money.`}
      >
        {releasing && <ReleaseForm rfp={releasing} onClose={() => setIsReleaseOpen(false)} onRelease={onReleaseRFP} />}
      </DialogFrame>
    </div>
  );
};
