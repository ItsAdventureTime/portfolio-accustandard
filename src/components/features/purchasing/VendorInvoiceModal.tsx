'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field, PesoInput } from '@/components/common/Field';
import { formatPeso, todayIso } from '@/lib/workflow';

interface VendorInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchaseOrder: any | null;
  onSaveInvoice: (invoice: any) => Promise<boolean>;
}

function InvoiceForm({ purchaseOrder, onClose, onSaveInvoice }: Omit<VendorInvoiceModalProps, 'isOpen'>) {
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(todayIso());
  const [quantity, setQuantity] = useState(Number(purchaseOrder.rrQtyReceived) || 0);
  const [amount, setAmount] = useState(Number(purchaseOrder.totalAmount) || 0);
  const [fileName, setFileName] = useState('');
  return (
    <StepForm
      steps={['Invoice']}
      submitLabel="Save invoice"
      onClose={onClose}
      validate={() => {
        if (!invoiceNo.trim() || !invoiceDate) return 'Enter the invoice number and date.';
        if (invoiceDate > todayIso()) return 'The invoice date cannot be in the future.';
        if (!Number.isInteger(quantity) || quantity < 1 || amount <= 0) return 'Enter a whole quantity and an amount above zero.';
        return fileName ? null : 'Choose the invoice file.';
      }}
      onSubmit={() =>
        onSaveInvoice({
          invoiceNo: invoiceNo.trim().toUpperCase(),
          invoiceDate,
          vendorName: purchaseOrder.vendorName,
          poNo: purchaseOrder.poNumber,
          invoicedQty: quantity,
          unitPrice: Math.round((amount / quantity) * 100) / 100,
          amount,
          fileName,
        })
      }
    >
      {() => (
        <>
          <FactList
            facts={[
              { label: 'Vendor', value: purchaseOrder.vendorName },
              { label: 'Order total', value: formatPeso(purchaseOrder.totalAmount) },
              { label: 'Received', value: `${purchaseOrder.rrQtyReceived || 0} of ${purchaseOrder.poQty}` },
              { label: 'Product', value: purchaseOrder.itemDescription },
            ]}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Invoice number">
              <input className="lh-input" value={invoiceNo} onChange={(event) => setInvoiceNo(event.target.value)} />
            </Field>
            <Field label="Invoice date">
              <input type="date" max={todayIso()} className="lh-input" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} />
            </Field>
            <Field label="Quantity on invoice">
              <input type="number" min="1" step="1" className="lh-input" value={quantity || ''} onChange={(event) => setQuantity(Number(event.target.value))} />
            </Field>
            <Field label="Invoice total" hint="Enter the amount as printed on the invoice.">
              <PesoInput value={amount} onChange={setAmount} />
            </Field>
            <Field label="Invoice file" hint="Only the file name is saved, not the file." className="sm:col-span-2">
              <input type="file" accept=".pdf,image/*" className="lh-input lh-file" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')} />
            </Field>
          </div>
        </>
      )}
    </StepForm>
  );
}

export const VendorInvoiceModal: React.FC<VendorInvoiceModalProps> = ({ isOpen, purchaseOrder, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title={`Record invoice for ${purchaseOrder?.poNumber ?? 'order'}`} intro="Copy the details from the vendor invoice. The next step compares it with the order and the receipt." size="lg">
    {purchaseOrder && <InvoiceForm purchaseOrder={purchaseOrder} {...props} />}
  </DialogFrame>
);
