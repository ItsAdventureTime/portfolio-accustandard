'use client';

import React, { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field, PesoInput } from '@/components/common/Field';
import { FilterBar, FilterSelect, PageHeader, RecordTable, type RecordColumn } from '@/components/common/RecordTable';
import { STATEMENT_DOCUMENT_ID, StatementDocument } from '@/components/documents/PrintedDocuments';
import { canEditStatements, type Role } from '@/lib/permissions';
import { useSearchText, useUrlChoice } from '@/lib/useUrlState';
import {
  buildStatementRows,
  daysUntil,
  formatDate,
  formatPeso,
  parseDateTimestamp,
  todayIso,
  type StatementRow,
  type WorkflowTone,
} from '@/lib/workflow';

export interface InvoiceEntry {
  soaNumber: string;
  salesInvoiceNo: string;
  drNo: string;
  siDate: string;
  dueDate: string;
  ageDays: number;
  invoiceAmount: number;
  amountPaid: number;
}

export interface CheckAllocation {
  invoiceNo: string;
  amount: number;
}

interface StatementOfAccountProps {
  soaRows: any[];
  isLoading: boolean;
  viewAsRole: Role;
  onOpenPrintModal: (title: string, elementId: string, content: React.ReactNode) => void;
  onOpenExportModal: (title: string, filename: string, data: object[]) => void;
  onAllocateCollection: (checkNo: string, bank: string, checkAmount: number, allocations: CheckAllocation[]) => Promise<boolean>;
  onSaveInvoice: (entry: InvoiceEntry, id?: string) => Promise<boolean>;
  onDeleteInvoice: (id: string, salesInvoiceNo: string) => Promise<boolean>;
}

const isPastDue = (row: StatementRow) => row.invoiceBalance > 0 && (daysUntil(row.dueDate) ?? 0) < 0;

function describeInvoice(row: StatementRow): { label: string; tone: WorkflowTone } {
  if (row.invoiceBalance <= 0) return { label: 'Paid', tone: 'done' };
  const days = daysUntil(row.dueDate);
  if (days === null) return { label: 'No due date', tone: 'neutral' };
  if (days < 0) return { label: `${-days} ${days === -1 ? 'day' : 'days'} past due`, tone: 'problem' };
  if (days === 0) return { label: 'Due today', tone: 'waiting' };
  return { label: `Due in ${days} ${days === 1 ? 'day' : 'days'}`, tone: 'waiting' };
}

const addDays = (iso: string, days: number) => {
  const timestamp = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(timestamp) ? '' : new Date(timestamp + days * 86_400_000).toISOString().slice(0, 10);
};

interface InvoiceFormProps {
  statements: readonly StatementRow[];
  row: StatementRow | null;
  defaultSoa: string;
  onClose: () => void;
  onSave: StatementOfAccountProps['onSaveInvoice'];
}

function InvoiceForm({ statements, row, defaultSoa, onClose, onSave }: InvoiceFormProps) {
  const termsOf = (number: string) => Number.parseInt(statements.find((item) => item.soaNumber === number)?.terms ?? '', 10) || 30;
  const [soaNumber, setSoaNumber] = useState(row?.soaNumber ?? (defaultSoa || statements[0]?.soaNumber || ''));
  const [invoiceNo, setInvoiceNo] = useState(row?.salesInvoiceNo ?? '');
  const [deliveryNo, setDeliveryNo] = useState(row?.drNo ?? '');
  const [invoiceDate, setInvoiceDate] = useState(row?.siDate ?? todayIso());
  const [dueDate, setDueDate] = useState(row?.dueDate ?? addDays(todayIso(), termsOf(soaNumber)));
  const [amount, setAmount] = useState(row?.invoiceAmount ?? 0);
  const [paid, setPaid] = useState(row?.amountPaid ?? 0);

  return (
    <StepForm
      steps={['Invoice']}
      submitLabel={row ? 'Save changes' : 'Add invoice'}
      onClose={onClose}
      validate={() => {
        if (!invoiceNo.trim() || !deliveryNo.trim()) return 'Enter the sales invoice number and the delivery receipt number.';
        if (!invoiceDate || !dueDate) return 'Enter the invoice date and the due date.';
        if (dueDate < invoiceDate) return 'The due date cannot be before the invoice date.';
        if (amount <= 0) return 'Enter an invoice amount above zero.';
        if (paid > amount) return 'The amount paid cannot be higher than the invoice amount.';
        return null;
      }}
      onSubmit={() =>
        onSave(
          {
            soaNumber,
            salesInvoiceNo: invoiceNo.trim().toUpperCase(),
            drNo: deliveryNo.trim().toUpperCase(),
            siDate: invoiceDate,
            dueDate,
            ageDays: Math.max(0, -(daysUntil(invoiceDate) ?? 0)),
            invoiceAmount: amount,
            amountPaid: paid,
          },
          row?.id,
        )
      }
    >
      {() => (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Client" className="sm:col-span-2">
            <select
              className="lh-input"
              value={soaNumber}
              disabled={Boolean(row)}
              onChange={(event) => {
                setSoaNumber(event.target.value);
                setDueDate(addDays(invoiceDate, termsOf(event.target.value)));
              }}
            >
              {statements.map((item) => (
                <option key={item.soaNumber} value={item.soaNumber}>{`${item.clientName}, ${item.terms}`}</option>
              ))}
            </select>
          </Field>
          <Field label="Sales invoice number">
            <input className="lh-input" value={invoiceNo} onChange={(event) => setInvoiceNo(event.target.value)} placeholder="INV-8470" />
          </Field>
          <Field label="Delivery receipt number">
            <input className="lh-input" value={deliveryNo} onChange={(event) => setDeliveryNo(event.target.value)} placeholder="DR-7355" />
          </Field>
          <Field label="Invoice date">
            <input
              type="date"
              className="lh-input"
              value={invoiceDate}
              onChange={(event) => {
                setInvoiceDate(event.target.value);
                setDueDate(addDays(event.target.value, termsOf(soaNumber)));
              }}
            />
          </Field>
          <Field label="Due date" hint={`Terms: ${termsOf(soaNumber)} days`}>
            <input type="date" className="lh-input" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </Field>
          <Field label="Invoice amount">
            <PesoInput value={amount} onChange={setAmount} />
          </Field>
          <Field label="Amount paid" optional>
            <PesoInput value={paid} onChange={setPaid} />
          </Field>
        </div>
      )}
    </StepForm>
  );
}

interface CheckFormProps {
  openInvoices: readonly StatementRow[];
  onClose: () => void;
  onAllocate: StatementOfAccountProps['onAllocateCollection'];
}

function CheckForm({ openInvoices, onClose, onAllocate }: CheckFormProps) {
  const [checkNo, setCheckNo] = useState('');
  const [bank, setBank] = useState('');
  const [amount, setAmount] = useState(0);
  const [allocated, setAllocated] = useState<Record<string, number>>({});
  const clients = [...new Set(openInvoices.map((row) => row.clientName))].sort();
  const [client, setClient] = useState(clients[0] ?? '');
  const invoices = openInvoices.filter((row) => row.clientName === client);
  const total = invoices.reduce((sum, row) => sum + (allocated[row.id] ?? 0), 0);
  const left = Math.round((amount - total) * 100) / 100;

  return (
    <StepForm
      steps={['Check details', 'Choose invoices']}
      submitLabel="Save check"
      onClose={onClose}
      validate={(step) => {
        if (step === 0) return checkNo.trim() && bank.trim() && amount > 0 ? null : 'Enter the check number, the bank, and an amount above zero.';
        const tooHigh = invoices.find((row) => (allocated[row.id] ?? 0) > row.invoiceBalance);
        if (tooHigh) return `${tooHigh.salesInvoiceNo} has a balance of ${formatPeso(tooHigh.invoiceBalance)}. Enter that amount or less.`;
        if (total <= 0) return 'Enter an amount for at least one invoice.';
        return left < 0 ? `The invoices add up to ${formatPeso(-left)} more than the check.` : null;
      }}
      onSubmit={() =>
        onAllocate(
          checkNo.trim().toUpperCase(),
          bank.trim(),
          amount,
          invoices.filter((row) => (allocated[row.id] ?? 0) > 0).map((row) => ({ invoiceNo: row.salesInvoiceNo, amount: allocated[row.id] })),
        )
      }
    >
      {(step) =>
        step === 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Client" className="sm:col-span-2">
              <select className="lh-input" value={client} onChange={(event) => { setClient(event.target.value); setAllocated({}); }}>
                {clients.map((name) => <option key={name}>{name}</option>)}
              </select>
            </Field>
            <Field label="Check or transfer number">
              <input className="lh-input" value={checkNo} onChange={(event) => setCheckNo(event.target.value)} placeholder="CHK-FICB-40901" />
            </Field>
            <Field label="Bank">
              <input className="lh-input" value={bank} onChange={(event) => setBank(event.target.value)} placeholder="First Islands Commercial Bank" />
            </Field>
            <Field label="Amount received" className="sm:col-span-2">
              <PesoInput value={amount} onChange={setAmount} />
            </Field>
          </div>
        ) : (
          <>
            {invoices.map((row) => (
              <Field key={row.id} label={row.salesInvoiceNo} hint={`Balance ${formatPeso(row.invoiceBalance)}, due ${formatDate(row.dueDate)}`} optional>
                <PesoInput value={allocated[row.id] ?? 0} onChange={(value) => setAllocated((current) => ({ ...current, [row.id]: value }))} />
              </Field>
            ))}
            <FactList
              facts={[
                { label: 'Applied to invoices', value: `${formatPeso(total)} of ${formatPeso(amount)}` },
                { label: left < 0 ? 'Over the check amount' : 'Not applied to an invoice', value: formatPeso(Math.abs(left)) },
              ]}
            />
          </>
        )
      }
    </StepForm>
  );
}

export const StatementOfAccount: React.FC<StatementOfAccountProps> = ({
  soaRows,
  isLoading,
  viewAsRole,
  onOpenPrintModal,
  onOpenExportModal,
  onAllocateCollection,
  onSaveInvoice,
  onDeleteInvoice,
}) => {
  const [searchText, setSearchText] = useSearchText();
  const [clientParam, setClient] = useUrlChoice<string>('client', 'all');
  const [invoiceFilter, setInvoiceFilter] = useUrlChoice<string>('status', 'open', ['all', 'open', 'due', 'paid']);
  const [editing, setEditing] = useState<StatementRow | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isCheckOpen, setIsCheckOpen] = useState(false);
  const [removing, setRemoving] = useState<StatementRow | null>(null);
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  const rows = useMemo(() => buildStatementRows(soaRows), [soaRows]);
  const statements = useMemo(
    () => rows.filter((row, index) => row.soaNumber && rows.findIndex((item) => item.soaNumber === row.soaNumber) === index),
    [rows],
  );
  const canEdit = canEditStatements(viewAsRole);

  const client = statements.some((row) => row.soaNumber === clientParam) ? clientParam : 'all';
  const clientRows = client === 'all' ? rows : rows.filter((row) => row.soaNumber === client);
  const query = searchText.trim().toLowerCase();
  const shown = clientRows.filter(
    (row) =>
      (invoiceFilter === 'all' ||
        (invoiceFilter === 'due' ? isPastDue(row) : invoiceFilter === 'open' ? row.invoiceBalance > 0 : row.invoiceBalance <= 0)) &&
      (!query || [row.salesInvoiceNo, row.drNo, row.clientName, row.soaNumber].some((value) => value.toLowerCase().includes(query))),
  );

  const balance = clientRows.reduce((sum, row) => sum + row.invoiceBalance, 0);
  const pastDue = clientRows.filter(isPastDue).reduce((sum, row) => sum + row.invoiceBalance, 0);
  const openInvoices = rows.filter((row) => row.invoiceBalance > 0);
  const clientName = statements.find((row) => row.soaNumber === client)?.clientName;

  const columns: RecordColumn<StatementRow>[] = [
    { key: 'invoice', header: 'Invoice', cell: (row) => row.salesInvoiceNo, sortValue: (row) => row.salesInvoiceNo },
    { key: 'client', header: 'Client', cell: (row) => row.clientName, sortValue: (row) => row.clientName },
    { key: 'date', header: 'Invoice date', cell: (row) => formatDate(row.siDate), sortValue: (row) => parseDateTimestamp(row.siDate), nowrap: true, from: 1440 },
    { key: 'due', header: 'Due date', cell: (row) => formatDate(row.dueDate), sortValue: (row) => parseDateTimestamp(row.dueDate), nowrap: true },
    { key: 'amount', header: 'Amount', cell: (row) => formatPeso(row.invoiceAmount), sortValue: (row) => row.invoiceAmount, alignRight: true },
    { key: 'paid', header: 'Paid', cell: (row) => formatPeso(row.amountPaid), sortValue: (row) => row.amountPaid, alignRight: true, from: 1440 },
    { key: 'balance', header: 'Balance', cell: (row) => <span className="font-semibold">{formatPeso(row.invoiceBalance)}</span>, sortValue: (row) => row.invoiceBalance, alignRight: true },
  ];

  const clearFilters = () => {
    setSearchText('');
    setClient('all');
    setInvoiceFilter('all');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Statements"
        summary={
          isLoading
            ? 'Loading client invoices…'
            : `${statements.length} clients with ${openInvoices.length} open ${openInvoices.length === 1 ? 'invoice' : 'invoices'}. Choose one client to print their statement.`
        }
      >
        {rows.length > 0 && (
          <button
            type="button"
            className="lh-btn-secondary"
            onClick={() => onOpenExportModal('Statement invoices', 'accustandard_statement_invoices', shown.map(({ id: _id, ...row }) => row))}
          >
            Export
          </button>
        )}
        {canEdit && openInvoices.length > 0 && (
          <button type="button" className="lh-btn-secondary" onClick={() => setIsCheckOpen(true)}>Record check</button>
        )}
        {canEdit && statements.length > 0 && (
          <button type="button" className="lh-btn-primary" onClick={() => { setEditing(null); setIsInvoiceOpen(true); }}>Add invoice</button>
        )}
      </PageHeader>

      <FilterBar searchLabel="Search invoice, receipt, or client" searchText={searchText} onSearchChange={setSearchText} shown={shown.length} total={rows.length} onClear={query || client !== 'all' ? clearFilters : undefined}>
        <FilterSelect label="Client" value={client} onChange={setClient} options={[['all', 'All clients'], ...statements.map((row) => [row.soaNumber, row.clientName] as const)]} />
        <FilterSelect label="Invoice status" value={invoiceFilter} onChange={setInvoiceFilter} options={[['all', 'All invoices'], ['open', 'Open'], ['due', 'Past due'], ['paid', 'Paid']]} />
      </FilterBar>

      {rows.length > 0 && (
        <section aria-label={clientName ? `Balance for ${clientName}` : 'Balance for all clients'} className="lh-totals">
          <h2>{clientName ?? 'All clients'}</h2>
          <dl>
            <div>
              <dt>Past due</dt>
              <dd className={pastDue > 0 ? 'text-problem' : undefined}>{formatPeso(pastDue)}</dd>
            </div>
            <div>
              <dt>Not yet due</dt>
              <dd>{formatPeso(balance - pastDue)}</dd>
            </div>
            <div>
              <dt>Total balance</dt>
              <dd>{formatPeso(balance)}</dd>
            </div>
          </dl>
          {clientName && (
            <button
              type="button"
              className="lh-btn-secondary"
              onClick={() =>
                onOpenPrintModal(
                  `Statement for ${clientName}`,
                  STATEMENT_DOCUMENT_ID,
                  <StatementDocument rows={clientRows} statementDate={todayIso()} />,
                )
              }
            >
              View and print
            </button>
          )}
        </section>
      )}

      {isLoading ? (
        <div role="status" className="border border-line bg-canvas-tint px-5 py-6 text-sm text-ink">Loading client invoices…</div>
      ) : (
        <RecordTable
          caption={clientName ? `Invoices for ${clientName}` : 'Invoices for all clients'}
          rows={shown}
          allRows={rows}
          rowId={(row) => row.id}
          columns={columns}
          status={describeInvoice}
          initialSort={{ key: 'due', direction: 'asc' }}
          emptyText={rows.length === 0 ? 'No client invoices are recorded yet.' : 'No invoices match these filters.'}
          onClearFilters={rows.length === 0 ? undefined : clearFilters}
          details={(row) => [
            { label: 'Statement', value: row.soaNumber || 'Not recorded' },
            { label: 'Delivery receipt', value: row.drNo || 'Not recorded' },
            { label: 'Terms', value: row.terms || 'Not recorded' },
            { label: 'Age', value: `${row.ageDays} ${row.ageDays === 1 ? 'day' : 'days'}` },
            { label: 'Sales officer', value: row.salesperson || 'Not recorded' },
          ]}
          actions={(row) =>
            canEdit ? (
              <>
                <button type="button" className="lh-btn-secondary" onClick={() => { setRemoving(row); setIsRemoveOpen(true); }}>Remove</button>
                <button type="button" className="lh-btn-secondary" onClick={() => { setEditing(row); setIsInvoiceOpen(true); }}>Edit invoice</button>
              </>
            ) : null
          }
        />
      )}

      <DialogFrame
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        title={editing ? `Edit ${editing.salesInvoiceNo}` : 'Add invoice'}
        intro="The client balance is worked out again when you save."
      >
        <InvoiceForm statements={statements} row={editing} defaultSoa={client === 'all' ? '' : client} onClose={() => setIsInvoiceOpen(false)} onSave={onSaveInvoice} />
      </DialogFrame>

      <DialogFrame isOpen={isCheckOpen} onClose={() => setIsCheckOpen(false)} title="Record check" intro="Split one client payment over their open invoices.">
        <CheckForm openInvoices={openInvoices} onClose={() => setIsCheckOpen(false)} onAllocate={onAllocateCollection} />
      </DialogFrame>

      <ConfirmDialog
        isOpen={isRemoveOpen}
        onClose={() => setIsRemoveOpen(false)}
        title={`Remove ${removing?.salesInvoiceNo ?? 'this invoice'}?`}
        intro={`The invoice leaves the statement of ${removing?.clientName ?? 'this client'} and the balance changes. You cannot undo this.`}
        confirmLabel="Remove invoice"
        onConfirm={() => (removing ? onDeleteInvoice(removing.id, removing.salesInvoiceNo) : Promise.resolve(false))}
      />
    </div>
  );
};
