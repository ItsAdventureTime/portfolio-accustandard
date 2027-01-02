'use client';

import React, { useMemo, useState } from 'react';
import {
  QUOTATION_DOCUMENT_ID,
  QuotationDocument,
  quotationTotal,
  RFQ_DOCUMENT_ID,
  RfqDocument,
} from '@/components/documents/PrintedDocuments';
import { ApprovalPath } from '@/components/common/ApprovalPath';
import { FilterBar, FilterSelect, PageHeader, RecordTable, ViewSwitch, type RecordColumn } from '@/components/common/RecordTable';
import { canSubmitQuotations, canWriteQuotations, selectActiveRfqs, selectWaitingQuotes, type ApprovalRecord, type Role } from '@/lib/permissions';
import { ProductDrawing } from '@/components/illustrations/ProductDrawing';
import { findSku } from '@/lib/stock';
import { useSearchText, useUrlChoice } from '@/lib/useUrlState';
import {
  describeQuotationWorkflow,
  formatDate,
  formatPeso,
  parseDateTimestamp,
  type WorkflowTone,
} from '@/lib/workflow';

interface QuotationGeneratorProps {
  rfqList: any[];
  quotationsList: any[];
  inventoryList: any[];
  approvalsList: readonly ApprovalRecord[];
  viewAsRole: Role;
  onOpenPrintModal: (title: string, elementId: string, content: React.ReactNode) => void;
  onOpenCreateModal: (rfq?: any) => void;
  onSubmitForApproval: (quote: any) => Promise<boolean>;
  onOpenClientRoiModal: (rfq: any) => void;
  onOpenClientAcceptanceModal: (quote: any) => void;
}

const CLIENT_STATUSES = new Set(['AWAITING_CLIENT_APPROVAL', 'PENDING_CLIENT_SIGNATURE', 'CLIENT_APPROVAL_PENDING']);

function describeRfq(rfq: any, hasQuotation: boolean): { label: string; tone: WorkflowTone; isOpen: boolean } {
  if (rfq.currentStage === 'CLOSED') return { label: 'Closed', tone: 'neutral', isOpen: false };
  if (rfq.currentStage === 'CONVERTED' || hasQuotation) return { label: 'Quoted', tone: 'done', isOpen: false };
  if (rfq.marketingRoiStatus === 'ROI_COMPLETED') return { label: 'Ready to quote', tone: 'waiting', isOpen: true };
  return { label: 'Needs ROI', tone: 'waiting', isOpen: true };
}

export const QuotationGenerator: React.FC<QuotationGeneratorProps> = ({
  rfqList,
  quotationsList,
  inventoryList,
  approvalsList,
  viewAsRole,
  onOpenPrintModal,
  onOpenCreateModal,
  onSubmitForApproval,
  onOpenClientRoiModal,
  onOpenClientAcceptanceModal,
}) => {
  const [view, setView] = useUrlChoice<'quotations' | 'rfqs'>('tab', 'quotations', ['quotations', 'rfqs']);
  const [searchText, setSearchText] = useSearchText();
  const [statusParam, setStatusFilter] = useUrlChoice<string>('status', 'all');
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const canWrite = canWriteQuotations(viewAsRole);
  const canSubmit = canSubmitQuotations(viewAsRole);

  const quotations = useMemo(
    () =>
      quotationsList.map((quote) => {
        const approval = approvalsList.find((item) => item.qrn === quote.qrn) ?? null;
        return { ...quote, approval, total: quotationTotal(quote), workflow: describeQuotationWorkflow(quote, approval) };
      }),
    [approvalsList, quotationsList],
  );
  const rfqs = useMemo(
    () =>
      rfqList.map((rfq) => ({
        ...rfq,
        workflow: describeRfq(rfq, quotationsList.some((quote) => quote.rfqNo && quote.rfqNo === rfq.rfqNo)),
      })),
    [quotationsList, rfqList],
  );

  const records: any[] = view === 'quotations' ? quotations : rfqs;
  const statuses = [...new Set(records.map((record) => record.workflow.label as string))].sort();
  const statusFilter = statuses.includes(statusParam) ? statusParam : 'all';
  const query = searchText.trim().toLowerCase();
  const shown = records.filter(
    (record) =>
      (statusFilter === 'all' || record.workflow.label === statusFilter) &&
      (!query ||
        [record.qrn, record.rfqNo, record.clientName, record.clientFacility, record.customerName, record.requestedBy].some((value) =>
          String(value ?? '').toLowerCase().includes(query),
        )),
  );
  const clearFilters = () => {
    setSearchText('');
    setStatusFilter('all');
  };

  const waiting = selectWaitingQuotes(quotationsList).length;
  const openRfqs = selectActiveRfqs(rfqList, quotationsList).length;

  const submit = async (quote: any) => {
    if (submittingId) return;
    setSubmittingId(quote.id);
    try {
      await onSubmitForApproval(quote);
    } finally {
      setSubmittingId(null);
    }
  };

  const quotationColumns: RecordColumn<any>[] = [
    { key: 'number', header: 'Quotation', cell: (quote) => quote.qrn, sortValue: (quote) => quote.qrn },
    { key: 'client', header: 'Client', cell: (quote) => quote.clientFacility, sortValue: (quote) => quote.clientFacility },
    { key: 'date', header: 'Date', cell: (quote) => formatDate(quote.quotationDate), sortValue: (quote) => parseDateTimestamp(quote.quotationDate), nowrap: true },
    { key: 'total', header: 'Total', cell: (quote) => <span className="font-semibold">{formatPeso(quote.total)}</span>, sortValue: (quote) => quote.total, alignRight: true },
    { key: 'next', header: 'Next step', cell: (quote) => quote.workflow.nextStep },
  ];

  const rfqColumns: RecordColumn<any>[] = [
    { key: 'number', header: 'RFQ', cell: (rfq) => rfq.rfqNo, sortValue: (rfq) => rfq.rfqNo },
    { key: 'client', header: 'Client', cell: (rfq) => rfq.customerName, sortValue: (rfq) => rfq.customerName },
    { key: 'date', header: 'Received', cell: (rfq) => formatDate(rfq.receivedDate || rfq.createdAt), sortValue: (rfq) => parseDateTimestamp(rfq.receivedDate || rfq.createdAt), nowrap: true },
    { key: 'census', header: 'Tests per day', cell: (rfq) => rfq.censusPerDay || 'Not recorded', sortValue: (rfq) => Number(rfq.censusPerDay), alignRight: true },
    { key: 'price', header: 'Expected price', cell: (rfq) => <span className="font-semibold">{formatPeso(rfq.proposedSellingPrice)}</span>, sortValue: (rfq) => Number(rfq.proposedSellingPrice), alignRight: true },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="RFQs and quotations"
        summary={`${openRfqs} ${openRfqs === 1 ? 'request needs' : 'requests need'} a quotation. ${waiting} ${waiting === 1 ? 'quotation is' : 'quotations are'} waiting on a client.`}
      >
        {canWrite && (
          <button type="button" className="lh-btn-primary" onClick={() => onOpenCreateModal()}>New quotation</button>
        )}
      </PageHeader>

      <ViewSwitch
        label="Sales lists"
        active={view}
        onSelect={(next) => { setView(next); clearFilters(); }}
        tabs={[['quotations', `Quotations (${quotationsList.length})`], ['rfqs', `Client requests (${rfqList.length})`]]}
      />

      <FilterBar searchLabel={view === 'quotations' ? 'Search quotation or client' : 'Search RFQ or client'} searchText={searchText} onSearchChange={setSearchText} shown={shown.length} total={records.length} onClear={query || statusFilter !== 'all' ? clearFilters : undefined}>
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={[['all', 'All statuses'], ...statuses.map((label) => [label, label] as const)]} />
      </FilterBar>

      {view === 'quotations' ? (
        <RecordTable
          key="quotations"
          caption="Quotations"
          picture={(quote) => <ProductDrawing sku={findSku(inventoryList, quote.itemDescription)} />}
          rows={shown}
          allRows={quotations}
          rowId={(quote) => String(quote.id)}
          columns={quotationColumns}
          status={(quote) => quote.workflow}
          initialSort={{ key: 'date', direction: 'desc' }}
          openFirst={(quote) => (canSubmit && quote.status === 'DRAFT') || (canWrite && CLIENT_STATUSES.has(quote.status))}
          emptyText={records.length === 0 ? 'No quotations are recorded yet.' : 'No quotations match these filters.'}
          onClearFilters={records.length === 0 ? undefined : clearFilters}
          details={(quote) => [
            {
              label: 'Items',
              value: (
                <ul>
                  {(quote.items ?? []).map((item: any, index: number) => (
                    <li key={item.id ?? index}>{`${item.description}, ${item.packaging} at ${formatPeso(item.unitPrice)}`}</li>
                  ))}
                </ul>
              ),
            },
            { label: 'Contact', value: quote.clientName || 'Not recorded' },
            { label: 'RFQ', value: quote.rfqNo || 'None linked' },
            { label: 'Approval', value: quote.approval ? <ApprovalPath approval={quote.approval} viewAsRole={viewAsRole} /> : 'Not submitted' },
            ...(quote.clientPoReference ? [{ label: 'Client order', value: `${quote.clientPoReference}, ${formatDate(quote.clientApprovalDate)}` }] : []),
          ]}
          actions={(quote) => (
            <>
              <button
                type="button"
                className="lh-btn-secondary"
                onClick={() => onOpenPrintModal(`Quotation ${quote.qrn}`, QUOTATION_DOCUMENT_ID, <QuotationDocument quote={quote} />)}
              >
                View and print
              </button>
              {canSubmit && quote.status === 'DRAFT' && (
                <button type="button" className="lh-btn-primary" disabled={submittingId !== null} aria-busy={submittingId === quote.id} onClick={() => void submit(quote)}>
                  {submittingId === quote.id ? 'Submitting…' : 'Submit for approval'}
                </button>
              )}
              {canWrite && CLIENT_STATUSES.has(quote.status) && (
                <button type="button" className="lh-btn-primary" onClick={() => onOpenClientAcceptanceModal(quote)}>Record acceptance</button>
              )}
            </>
          )}
        />
      ) : (
        <RecordTable
          key="rfqs"
          caption="Client requests for quotation"
          rows={shown}
          allRows={rfqs}
          rowId={(rfq) => String(rfq.id)}
          columns={rfqColumns}
          status={(rfq) => rfq.workflow}
          initialSort={{ key: 'date', direction: 'desc' }}
          openFirst={(rfq) => canWrite && rfq.workflow.isOpen}
          emptyText={records.length === 0 ? 'No client requests are recorded yet.' : 'No client requests match these filters.'}
          onClearFilters={records.length === 0 ? undefined : clearFilters}
          details={(rfq) => [
            { label: 'Sales officer', value: rfq.requestedBy || 'Not recorded' },
            { label: 'Contract', value: rfq.expectedContractMonths ? `${rfq.expectedContractMonths} months` : 'Not recorded' },
            { label: 'Current machine', value: rfq.existingMachine || 'Not recorded' },
            { label: 'Remarks', value: rfq.remarks || 'None' },
          ]}
          actions={(rfq) => (
            <>
              <button
                type="button"
                className="lh-btn-secondary"
                onClick={() => onOpenPrintModal(`Request ${rfq.rfqNo}`, RFQ_DOCUMENT_ID, <RfqDocument rfq={rfq} />)}
              >
                View and print
              </button>
              {canWrite && rfq.workflow.isOpen && (
                <button
                  type="button"
                  className={rfq.workflow.label === 'Needs ROI' ? 'lh-btn-primary' : 'lh-btn-secondary'}
                  onClick={() => onOpenClientRoiModal(rfq)}
                >
                  Calculate ROI
                </button>
              )}
              {canWrite && rfq.workflow.label === 'Ready to quote' && (
                <button type="button" className="lh-btn-primary" onClick={() => onOpenCreateModal(rfq)}>Create quotation</button>
              )}
            </>
          )}
        />
      )}

      <p className="text-sm text-ink-muted">Marketing reviews each quotation first, then the General Manager decides. The client sees it after both approve.</p>
    </div>
  );
};
