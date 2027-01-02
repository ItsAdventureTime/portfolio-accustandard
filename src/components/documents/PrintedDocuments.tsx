import React from 'react';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import { COMPANY } from '@/lib/demoData';
import { formatDate, formatPeso, type StatementRow } from '@/lib/workflow';

export const QUOTATION_DOCUMENT_ID = 'printableQuotationDoc';
export const STATEMENT_DOCUMENT_ID = 'printable-soa-target';
export const RFQ_DOCUMENT_ID = 'printable-rfq-target';

function LetterheadPage({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div id={id} className="lh-paper print-page">
      <div className="flex items-end justify-between gap-6 pb-4">
        <AccustandardLogo size="lg" />
        <p className="text-right leading-snug">
          {COMPANY.name}
          <br />
          {COMPANY.country}
        </p>
      </div>
      <div className="lh-double-rule" />
      {children}
      <div className="lh-double-rule mt-10" />
    </div>
  );
}

export function quotationTotal(quote: any): number {
  const items: any[] = quote?.items ?? [];
  if (items.length === 0) return Number(quote?.totalPrice ?? quote?.totalAmount) || 0;
  return items.reduce((sum, item) => sum + (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0), 0);
}

// Controlled document: keep the wording and the column order.
export function QuotationDocument({ quote }: { quote: any }) {
  const items: any[] = quote.items ?? [];
  return (
    <LetterheadPage id={QUOTATION_DOCUMENT_ID}>
      <div className="mt-5 text-right font-bold">
        <p>QUOTATION: {quote.qrn}</p>
        <p>{formatDate(quote.quotationDate)}</p>
      </div>
      <div className="mt-4">
        <p className="text-sm font-bold">{quote.clientName}</p>
        <p className="font-bold">{quote.clientFacility}</p>
        <p>{quote.clientAddress}</p>
      </div>
      <p className="mt-5 italic">Hello,</p>
      <p className="mt-1.5">We are pleased to submit the following supply and delivery proposal:</p>
      <table className="lh-paper-table mt-5">
        <thead>
          <tr>
            <th scope="col" className="text-left">PRODUCT DESCRIPTION</th>
            <th scope="col">PACKAGING</th>
            <th scope="col" className="text-right">UNIT PRICE (PHP)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id ?? index}>
              <td>{item.description}</td>
              <td className="text-center">{item.packaging}</td>
              <td className="text-right">{formatPeso(item.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="text-right font-bold">TOTAL PROPOSAL VALUE:</td>
            <td className="text-right font-bold">{formatPeso(quotationTotal(quote))}</td>
          </tr>
        </tfoot>
      </table>
      <div className="mt-6 space-y-1">
        <p className="font-bold">TERMS AND CONDITIONS:</p>
        <p><strong>DELIVERY:</strong> 30-60 days from date of receipt of Purchase Order.</p>
        <p><strong>PAYMENT:</strong> Thirty (30) days upon invoice date</p>
        <p><strong>PROPOSAL VALIDITY:</strong> This quotation is valid for thirty (30) days, thereafter subject to reconfirmation.</p>
        <p className="pt-2">Thank you for considering our quotation. We look forward to the opportunity to serve you.</p>
      </div>
      <p className="mt-6">Respectfully,</p>
      <p className="mt-8 w-fit border-b border-ink text-sm font-bold">Katrina Evangelista, RMT</p>
      <p>Product Marketing Manager</p>
      <div className="mt-8 border-t-[3px] border-t-brand-blue pt-[2px]">
        <div className="border-t-[3px] border-t-brand-red" />
        <p className="mt-3 text-center text-ink-muted">{COMPANY.name} &bull; Official Quotation Document</p>
      </div>
    </LetterheadPage>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (iso: string) => {
  const [year, month, day] = iso.split('-');
  return day ? `${day}-${MONTHS[Number(month) - 1]}-${year.slice(2)}` : '';
};

interface StatementDocumentProps {
  rows: readonly StatementRow[];
  statementDate: string;
}

// Controlled document: keep the wording, the 30-day split, and the column order.
export function StatementDocument({ rows, statementDate }: StatementDocumentProps) {
  const [first] = rows;
  const balance = rows.reduce((sum, row) => sum + row.invoiceBalance, 0);
  const over30 = rows.filter((row) => row.ageDays > 30).reduce((sum, row) => sum + row.invoiceBalance, 0);
  return (
    <LetterheadPage id={STATEMENT_DOCUMENT_ID}>
      <div className="mt-6 text-center">
        <h3 className="text-xl font-bold text-brand-navy">STATEMENT OF ACCOUNT</h3>
        <p>As of {shortDate(statementDate)}</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-6 border border-line bg-canvas-tint p-4">
        <div>
          <p>CLIENT / BILL TO:</p>
          <p className="text-sm font-bold">{first.clientName}</p>
          <p>{COMPANY.country}</p>
          <p className="mt-2">TERMS OF PAYMENT:</p>
          <p className="font-bold">{first.terms}</p>
        </div>
        <div className="text-right">
          <p>STATEMENT DATE:</p>
          <p className="font-bold">{shortDate(statementDate)}</p>
          <p className="mt-2">SALES REPRESENTATIVE:</p>
          <p className="font-bold">{first.salesperson}</p>
        </div>
      </div>
      <table className="lh-paper-table lh-paper-table--dense mt-6">
        <thead>
          <tr>
            {['SI No.', 'DR No.', 'SI Date', 'Due Date', 'Age', 'SI Amount', 'Amount Paid', 'SI Balance', 'Running Balance'].map((header) => (
              <th key={header} scope="col">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="text-center">{row.salesInvoiceNo}</td>
              <td className="text-center">{row.drNo}</td>
              <td className="text-center">{shortDate(row.siDate)}</td>
              <td className="text-center">{shortDate(row.dueDate)}</td>
              <td className="text-center">{row.ageDays}</td>
              <td className="text-right">{formatPeso(row.invoiceAmount)}</td>
              <td className="text-right">{row.amountPaid ? formatPeso(row.amountPaid) : '-'}</td>
              <td className="text-right">{formatPeso(row.invoiceBalance)}</td>
              <td className="text-right">{formatPeso(row.runningBalance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto mt-6 grid w-80 grid-cols-[1fr_auto] gap-y-1.5">
        <dt className="font-bold">AMOUNT DUE (&gt;30 DAYS)</dt>
        <dd className={`text-right font-bold ${over30 > 0 ? 'text-problem' : ''}`}>{formatPeso(over30)}</dd>
        <dt className="italic">NOT YET DUE (&le;30 DAYS)</dt>
        <dd className="text-right">{formatPeso(balance - over30)}</dd>
        <dt className="border-y-2 border-brand-navy py-1.5 text-sm font-bold">Total Current Balance</dt>
        <dd className="border-y-2 border-brand-navy py-1.5 text-right text-sm font-bold">{formatPeso(balance)}</dd>
      </dl>
      <p className="mt-8">Prepared By:</p>
      <p className="mt-6 w-fit min-w-48 border-b border-ink text-sm font-bold">{first.preparedBy}</p>
      <p>Accounting / Credit &amp; Collection Officer</p>
    </LetterheadPage>
  );
}

const recorded = (value: unknown) => String(value ?? '').trim() || 'Not recorded';

export function RfqDocument({ rfq }: { rfq: any }) {
  const sections: ReadonlyArray<readonly [string, ReadonlyArray<readonly [string, string]>]> = [
    ['1. Health facility', [
      ['Name of health facility', recorded(rfq.customerName)],
      ['Ownership', recorded(rfq.facilityOwnership)],
      ['Type of facility', recorded(rfq.institutionalCharacter)],
      ['Country', COMPANY.country],
    ]],
    ['2. Setup and contract', [
      ['Setup type', recorded(rfq.setupType)],
      ['Contract length', rfq.expectedContractMonths ? `${rfq.expectedContractMonths} months` : 'Not recorded'],
      ['Connection to the laboratory system', rfq.lisConnectivity ? 'Requested' : 'Not requested'],
      ['Special requests', recorded(rfq.specialRequest)],
    ]],
    ['3. Test census and current supplier', [
      ['Tests per day', rfq.censusPerDay ? String(rfq.censusPerDay) : 'Not recorded'],
      ['3-month test census', recorded(rfq.rtuCensusAttachmentName)],
      ['Current machine', recorded(rfq.existingMachine)],
      ['Current supplier', recorded(rfq.existingSupplier)],
      ['Remarks', recorded(rfq.remarks)],
    ]],
  ];
  return (
    <LetterheadPage id={RFQ_DOCUMENT_ID}>
      <div className="mt-5 flex items-end justify-between gap-6">
        <h3 className="text-xl font-bold text-brand-navy">Request for quotation</h3>
        <p className="text-right font-bold">
          {rfq.rfqNo}
          <br />
          {formatDate(rfq.receivedDate || rfq.createdAt)}
        </p>
      </div>
      {sections.map(([title, facts]) => (
        <section key={title} className="mt-6">
          <h4 className="border-b border-brand-navy pb-1 text-sm font-bold text-brand-navy">{title}</h4>
          <dl className="mt-2 grid grid-cols-[14rem_1fr] gap-y-1.5">
            {facts.map(([label, value]) => (
              <React.Fragment key={label}>
                <dt>{label}</dt>
                <dd className="font-bold">{value}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>
      ))}
      <div className="mt-10 grid grid-cols-2 gap-10">
        <div>
          <p>Requested &amp; submitted by:</p>
          <p className="mt-6 border-b border-ink text-sm font-bold">{recorded(rfq.requestedBy)}</p>
          <p>AccuStandard Sales Officer</p>
        </div>
        <div>
          <p>Approved for Marketing ROI review:</p>
          <p className="mt-6 border-b border-ink text-sm font-bold">&nbsp;</p>
          <p>AccuStandard Marketing Manager</p>
        </div>
      </div>
    </LetterheadPage>
  );
}
