'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field, PesoInput } from '@/components/common/Field';
import { COMPANY } from '@/lib/demoData';
import { formatDate, formatPeso, nextDocumentNumber, todayIso } from '@/lib/workflow';

interface CreateQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Filled in when the quotation answers a client request. */
  rfq: any | null;
  inventoryList: any[];
  quotationsList: any[];
  onSubmitQuotation: (newQuote: any) => Promise<boolean>;
}

interface Line {
  key: number;
  sku: string;
  quantity: number;
  unitPrice: number;
}

/** "Boxes" becomes "box" for a quantity of one. */
export function unitLabel(quantity: number, unit: unknown): string {
  const plural = String(unit ?? 'units').toLowerCase();
  if (quantity !== 1) return plural;
  return plural.endsWith('xes') ? plural.slice(0, -2) : plural.replace(/s$/, '');
}

function QuotationForm({ onClose, rfq, inventoryList, quotationsList, onSubmitQuotation }: Omit<CreateQuotationModalProps, 'isOpen'>) {
  const products = inventoryList.filter((lot, index) => inventoryList.findIndex((item) => item.sku === lot.sku) === index);
  const productOf = (sku: string) => products.find((item) => item.sku === sku);
  const newLine = (key: number): Line => ({ key, sku: products[0]?.sku ?? '', quantity: 1, unitPrice: Number(products[0]?.unitPrice) || 0 });

  const [facility, setFacility] = useState(rfq?.customerName ?? '');
  const [contact, setContact] = useState('');
  const [lines, setLines] = useState<Line[]>(() => [newLine(0)]);
  const [qrn] = useState(() => nextDocumentNumber('QTN', quotationsList.map((quote) => quote.qrn)));
  const total = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const change = (key: number, values: Partial<Line>) =>
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...values } : line)));

  const validate = (step: number) => {
    if (step === 0) return facility.trim() && contact.trim() ? null : 'Enter the client and the contact person.';
    if (step === 1) {
      if (lines.some((line) => !productOf(line.sku))) return 'Choose a product for every item.';
      return lines.every((line) => Number.isInteger(line.quantity) && line.quantity > 0 && line.unitPrice > 0)
        ? null
        : 'Every item needs a whole quantity and a price above zero.';
    }
    return null;
  };

  const handleSubmit = () => {
    const items = lines.map((line) => {
      const product = productOf(line.sku);
      return {
        id: `item-${line.key + 1}`,
        description: product.description,
        packaging: `${line.quantity} ${unitLabel(line.quantity, product.unit)}`,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      };
    });
    return onSubmitQuotation({
      qrn,
      rfqNo: rfq?.rfqNo ?? '',
      quotationDate: todayIso(),
      clientName: contact.trim(),
      clientFacility: facility.trim(),
      clientAddress: COMPANY.country,
      itemDescription: items[0].description,
      packaging: items[0].packaging,
      unitPrice: items[0].unitPrice,
      quantity: items[0].quantity,
      totalPrice: total,
      items,
    });
  };

  return (
    <StepForm steps={['Client', 'Items and prices', 'Check']} validate={validate} onSubmit={handleSubmit} onClose={onClose} submitLabel="Save draft">
      {(step) => {
        if (step === 0) {
          return (
            <>
              <Field label="Client" hint={rfq ? `From request ${rfq.rfqNo}` : undefined}>
                <input className="lh-input" value={facility} onChange={(event) => setFacility(event.target.value)} placeholder="Name of the hospital or laboratory" />
              </Field>
              <Field label="Contact person">
                <input className="lh-input" value={contact} onChange={(event) => setContact(event.target.value)} placeholder="Name on the quotation" />
              </Field>
            </>
          );
        }
        if (step === 1) {
          return (
            <>
              {lines.map((line, index) => (
                <fieldset key={line.key} className="grid gap-4 rounded-md border border-line p-4 sm:grid-cols-[1fr_1fr]">
                  <legend className="px-1 text-sm font-semibold text-brand-navy">{`Item ${index + 1}`}</legend>
                  <Field label="Product" className="sm:col-span-2">
                    <select
                      className="lh-input"
                      value={line.sku}
                      onChange={(event) => change(line.key, { sku: event.target.value, unitPrice: Number(productOf(event.target.value)?.unitPrice) || 0 })}
                    >
                      {products.map((item) => <option key={item.sku} value={item.sku}>{`${item.description} (${item.sku})`}</option>)}
                    </select>
                  </Field>
                  <Field label={`Quantity in ${String(productOf(line.sku)?.unit ?? 'units').toLowerCase()}`}>
                    <input type="number" min="1" step="1" className="lh-input" value={line.quantity || ''} onChange={(event) => change(line.key, { quantity: Number(event.target.value) })} />
                  </Field>
                  <Field label="Unit price">
                    <PesoInput value={line.unitPrice} onChange={(unitPrice) => change(line.key, { unitPrice })} />
                  </Field>
                  {lines.length > 1 && (
                    <button type="button" className="lh-btn-secondary justify-self-start" onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))}>
                      {`Remove item ${index + 1}`}
                    </button>
                  )}
                </fieldset>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" className="lh-btn-secondary" onClick={() => setLines((current) => [...current, newLine(Math.max(...current.map((line) => line.key)) + 1)])}>Add another item</button>
                <p className="font-semibold tabular-nums">{`Total ${formatPeso(total)}`}</p>
              </div>
            </>
          );
        }
        return (
          <>
            <FactList
              facts={[
                { label: 'Quotation', value: qrn },
                { label: 'Date', value: formatDate(todayIso()) },
                { label: 'Client', value: facility },
                { label: 'Contact person', value: contact },
                { label: 'Items', value: <ul>{lines.map((line) => <li key={line.key}>{`${line.quantity} ${unitLabel(line.quantity, productOf(line.sku)?.unit)}, ${productOf(line.sku)?.description}`}</li>)}</ul> },
                { label: 'Total', value: formatPeso(total) },
              ]}
            />
            <p className="text-ink-muted">This saves a draft. Submit it for approval from the quotations list. Saving does not reserve stock.</p>
          </>
        );
      }}
    </StepForm>
  );
}

export const CreateQuotationModal: React.FC<CreateQuotationModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="New quotation" intro="Prepare an offer for a hospital or laboratory." size="lg">
    <QuotationForm {...props} />
  </DialogFrame>
);
