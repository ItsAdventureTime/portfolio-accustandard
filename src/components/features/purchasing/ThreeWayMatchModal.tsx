'use client';

import React, { useState } from 'react';
import { DialogBody, DialogFooter, DialogFrame } from '@/components/common/DialogFrame';
import { formatPeso } from '@/lib/workflow';

interface ThreeWayMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchaseOrder: any | null;
  vendorInvoice?: any;
  onConfirmMatch: (invoice: any, purchaseOrder: any) => Promise<boolean>;
  onCorrectInvoice: () => void;
}

function MatchTable({ purchaseOrder, vendorInvoice, onClose, onConfirmMatch, onCorrectInvoice }: Omit<ThreeWayMatchModalProps, 'isOpen'>) {
  const [isBusy, setIsBusy] = useState(false);
  const ordered = Number(purchaseOrder.poQty) || 0;
  const received = Number(purchaseOrder.rrQtyReceived) || 0;
  const orderTotal = Number(purchaseOrder.totalAmount) || 0;
  const invoiceTotal = Number(vendorInvoice?.totalAmount) || 0;
  const invoiced = Number(vendorInvoice?.invoicedQty) || null;
  const rows = [
    {
      label: 'Quantity',
      order: String(ordered),
      receipt: String(received),
      invoice: invoiced === null ? 'Not recorded' : String(invoiced),
      isEqual: ordered === received && (invoiced === null || invoiced === ordered),
    },
    { label: 'Amount', order: formatPeso(orderTotal), receipt: 'Not on receipt', invoice: vendorInvoice ? formatPeso(invoiceTotal) : 'Not recorded', isEqual: Math.abs(orderTotal - invoiceTotal) < 0.01 },
  ];
  const isMatch = Boolean(vendorInvoice) && rows.every((row) => row.isEqual);

  const confirm = async () => {
    setIsBusy(true);
    try {
      if (await onConfirmMatch(vendorInvoice, purchaseOrder)) onClose();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      <DialogBody>
        <p>{`${purchaseOrder.vendorName}, ${purchaseOrder.itemDescription}`}</p>
        <div className="overflow-x-auto">
          <table className="lh-table lh-table-frame">
            <caption className="sr-only">Order, receipt, and invoice side by side</caption>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">What is compared</span></th>
                <th scope="col" className="text-right">Order</th>
                <th scope="col" className="text-right">Receipt</th>
                <th scope="col" className="text-right">Invoice</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="px-3.5 text-left font-semibold">{row.label}</th>
                  <td className="whitespace-nowrap text-right">{row.order}</td>
                  <td className="whitespace-nowrap text-right">{row.receipt}</td>
                  <td className="whitespace-nowrap text-right">{row.invoice}</td>
                  <td className={`whitespace-nowrap font-semibold ${row.isEqual ? 'text-done' : 'text-problem'}`}>{row.isEqual ? 'Same' : 'Different'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p role="status" className={isMatch ? undefined : 'border border-problem bg-problem-tint px-4 py-3 font-semibold text-problem'}>
          {isMatch
            ? `Invoice ${vendorInvoice.invoiceNumber} agrees with the order and the receipt.`
            : vendorInvoice
              ? 'The documents do not agree. Receive the missing goods first, or enter the corrected invoice. It replaces this one.'
              : 'Record the vendor invoice first.'}
        </p>
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" disabled={isBusy} onClick={onClose}>{isMatch ? 'Cancel' : 'Close'}</button>
        {isMatch && (
          <button type="button" className="lh-btn-primary" disabled={isBusy} aria-busy={isBusy} onClick={() => void confirm()}>
            {isBusy ? 'Saving…' : 'Confirm match'}
          </button>
        )}
        {!isMatch && (
          <button type="button" className="lh-btn-primary" onClick={onCorrectInvoice}>
            {vendorInvoice ? 'Enter corrected invoice' : 'Record invoice'}
          </button>
        )}
      </DialogFooter>
    </>
  );
}

export const ThreeWayMatchModal: React.FC<ThreeWayMatchModalProps> = ({ isOpen, purchaseOrder, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title={`3-way match for ${purchaseOrder?.poNumber ?? 'order'}`} intro="Order, receipt and invoice must agree before payment." size="lg">
    {purchaseOrder && <MatchTable purchaseOrder={purchaseOrder} {...props} />}
  </DialogFrame>
);
