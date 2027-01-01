'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field, PesoInput } from '@/components/common/Field';
import type { ReorderRequest } from '@/components/features/inventory/InventoryControl';
import { DEMO_VENDORS } from '@/lib/demoData';
import { formatDate, formatPeso, nextDocumentNumber, todayIso } from '@/lib/workflow';

interface CreatePOModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Filled in when the order starts from the reorder plan. */
  request: ReorderRequest | null;
  inventoryList: any[];
  existingPOs: any[];
  onSubmitPO: (newPO: any) => Promise<boolean>;
}

const CLOSED_STATUSES = new Set(['CLOSED', 'CANCELLED', 'VERIFIED_3WAY', 'REJECTED']);

function PurchaseOrderForm({ onClose, request, inventoryList, existingPOs, onSubmitPO }: Omit<CreatePOModalProps, 'isOpen'>) {
  const products = inventoryList.filter((lot, index) => inventoryList.findIndex((item) => item.sku === lot.sku) === index);
  const firstSku = request?.sku ?? products[0]?.sku ?? '';
  const costOf = (code: string) => Number(products.find((item) => item.sku === code)?.wmaCost) || 0;

  const [vendor, setVendor] = useState(request?.vendorName ?? '');
  const [sku, setSku] = useState(firstSku);
  const [quantity, setQuantity] = useState(request?.quantity ?? 0);
  const [unitCost, setUnitCost] = useState(() => costOf(firstSku));
  const [customerOrder, setCustomerOrder] = useState(request?.linkedCustomerPO ?? '');
  const [reason, setReason] = useState('');
  const [poNumber] = useState(() => nextDocumentNumber('PO', existingPOs.map((po) => po.poNumber)));

  const product = products.find((item) => item.sku === sku);
  const unit = String(product?.unit ?? 'units').toLowerCase();
  const needsCustomerOrder = Boolean(product?.itemClass?.includes('Class 3'));
  const openOrders = existingPOs.filter(
    (po) => po.sku === sku && !CLOSED_STATUSES.has(po.status) && Number(po.poQty) > Number(po.rrQtyReceived || 0),
  );
  const openQuantity = openOrders.reduce((sum, po) => sum + Number(po.poQty) - Number(po.rrQtyReceived || 0), 0);
  const openNumbers = openOrders.map((po) => po.poNumber).join(', ');
  const isCovered = openQuantity > 0 && quantity <= openQuantity;
  const isShortage = openQuantity > 0 && quantity > openQuantity;
  // The server orders only what the open orders do not cover.
  const orderQuantity = isShortage ? quantity - openQuantity : quantity;
  const total = orderQuantity * unitCost;

  const validate = (step: number) => {
    if (step === 0) return vendor.trim() ? null : 'Choose or enter a vendor.';
    if (step === 1) {
      if (!product) return 'Choose a product.';
      if (!Number.isInteger(quantity) || quantity < 1 || unitCost <= 0) return 'Enter a whole quantity and a unit cost above zero.';
      if (needsCustomerOrder && !customerOrder.trim()) return 'Class 3 products need an approved customer order number before you can order them.';
      if (isCovered) return `${openNumbers} already covers ${openQuantity} ${unit}. A second order for the same stock is blocked.`;
      if (isShortage && !reason.trim()) return `Explain why you need more than the ${openQuantity} ${unit} already on ${openNumbers}.`;
    }
    return null;
  };

  return (
    <StepForm
      steps={['Vendor', 'Product and quantity', 'Check']}
      validate={validate}
      onClose={onClose}
      submitLabel="Submit for approval"
      onSubmit={() =>
        onSubmitPO({
          poNumber,
          vendorName: vendor.trim(),
          itemDescription: product?.description ?? '',
          sku,
          itemClass: product?.itemClass ?? '',
          poQty: quantity,
          rrQtyReceived: 0,
          invoiceRef: 'Awaiting Receipt',
          totalAmount: quantity * unitCost,
          linkedCustomerPO: needsCustomerOrder ? customerOrder.trim() : 'N/A',
          isShortageException: isShortage,
          shortageReason: isShortage ? reason.trim() : null,
          status: 'PENDING_ACCOUNTING',
        })
      }
    >
      {(step) => {
        if (step === 0) {
          return (
            <Field label="Vendor" hint="Choose a known vendor or type a new name.">
              <input className="lh-input" list="vendor-names" value={vendor} onChange={(event) => setVendor(event.target.value)} autoComplete="off" />
            </Field>
          );
        }
        if (step === 1) {
          return (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Product" className="sm:col-span-2">
                <select className="lh-input" value={sku} onChange={(event) => { setSku(event.target.value); setUnitCost(costOf(event.target.value)); }}>
                  {products.map((item) => <option key={item.sku} value={item.sku}>{`${item.description} (${item.sku})`}</option>)}
                </select>
              </Field>
              <Field label={`Quantity in ${unit}`} hint={openQuantity > 0 ? `${openQuantity} ${unit} already on order: ${openNumbers}` : 'None on order now'}>
                <input type="number" min="1" step="1" className="lh-input" value={quantity || ''} onChange={(event) => setQuantity(Number(event.target.value))} />
              </Field>
              <Field label="Unit cost">
                <PesoInput value={unitCost} onChange={setUnitCost} />
              </Field>
              {needsCustomerOrder && (
                <Field label="Customer order number" hint="Required for Class 3 products." className="sm:col-span-2">
                  <input className="lh-input" value={customerOrder} onChange={(event) => setCustomerOrder(event.target.value)} placeholder="CPO-2026-418" />
                </Field>
              )}
              {isShortage && (
                <Field label="Reason for ordering more" hint={`Only the ${orderQuantity} ${unit} not yet on order are added.`} className="sm:col-span-2">
                  <input className="lh-input" value={reason} onChange={(event) => setReason(event.target.value)} />
                </Field>
              )}
            </div>
          );
        }
        return (
          <>
            <FactList
              facts={[
                { label: 'Purchase order', value: poNumber },
                { label: 'Date', value: formatDate(todayIso()) },
                { label: 'Vendor', value: vendor },
                { label: 'Product', value: `${product?.description ?? ''} (${sku})` },
                { label: 'Quantity', value: `${orderQuantity} ${unit}` },
                { label: 'Total', value: formatPeso(total) },
                ...(isShortage ? [{ label: 'Shortage reason', value: reason }] : []),
                ...(needsCustomerOrder ? [{ label: 'Customer order', value: customerOrder }] : []),
              ]}
            />
            <p className="text-ink-muted">Accounting reviews the order first, then the General Manager decides.</p>
          </>
        );
      }}
    </StepForm>
  );
}

export const CreatePOModal: React.FC<CreatePOModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="New purchase order" intro="Order stock from a vendor." size="lg">
    <datalist id="vendor-names">
      {DEMO_VENDORS.map((name) => <option key={name} value={name} />)}
    </datalist>
    <PurchaseOrderForm {...props} />
  </DialogFrame>
);
