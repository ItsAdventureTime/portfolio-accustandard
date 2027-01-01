'use client';

import React, { useState } from 'react';
import { DialogBody, DialogFooter, DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field } from '@/components/common/Field';
import { selectReceivablePurchaseOrders } from '@/lib/navigation';

interface ReceivingReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  poList: any[];
  initialPoId?: string | null;
  onReceivePO: (poId: string, receivedQty: number, details: { batchNumber: string; serialNumber: string }) => Promise<boolean>;
}

const remainingOf = (po: any) => Math.max(0, Number(po?.poQty) - Number(po?.rrQtyReceived || 0));

function ReceivingForm({ onClose, orders, initialPoId, onReceivePO }: Omit<ReceivingReportModalProps, 'isOpen' | 'poList'> & { orders: any[] }) {
  const firstOrder = orders.find((po) => String(po.id) === String(initialPoId)) ?? orders[0];
  const [poId, setPoId] = useState(String(firstOrder.id));
  const [quantity, setQuantity] = useState(() => remainingOf(firstOrder));
  const [lotNumber, setLotNumber] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const order = orders.find((po) => String(po.id) === poId) ?? firstOrder;
  const remaining = remainingOf(order);

  return (
    <StepForm
      steps={['Order', 'What arrived', 'Check']}
      submitLabel="Confirm receipt"
      onClose={onClose}
      validate={(step) => {
        if (step !== 1) return null;
        if (!Number.isInteger(quantity) || quantity < 1) return 'Enter a whole quantity above zero.';
        if (quantity > remaining) return `You cannot receive ${quantity}. Only ${remaining} are left on ${order.poNumber}.`;
        return lotNumber.trim() ? null : 'Enter the lot number printed on the delivery.';
      }}
      onSubmit={() => onReceivePO(poId, quantity, { batchNumber: lotNumber.trim().toUpperCase(), serialNumber: serialNumber.trim() })}
    >
      {(step) => {
        if (step === 0) {
          return (
            <>
              <Field label="Purchase order">
                <select
                  className="lh-input"
                  value={poId}
                  onChange={(event) => {
                    setPoId(event.target.value);
                    setQuantity(remainingOf(orders.find((po) => String(po.id) === event.target.value)));
                  }}
                >
                  {orders.map((po) => <option key={po.id} value={String(po.id)}>{`${po.poNumber}, ${po.vendorName}`}</option>)}
                </select>
              </Field>
              <FactList
                facts={[
                  { label: 'Product', value: order.itemDescription },
                  { label: 'SKU', value: order.sku },
                  { label: 'Received so far', value: `${order.rrQtyReceived || 0} of ${order.poQty}` },
                  { label: 'Still to come', value: remaining },
                ]}
              />
            </>
          );
        }
        if (step === 1) {
          return (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Quantity received" hint={`Up to ${remaining}`}>
                <input type="number" min="1" max={remaining} step="1" className="lh-input" value={quantity || ''} onChange={(event) => setQuantity(Number(event.target.value))} />
              </Field>
              <Field label="Lot number">
                <input className="lh-input" value={lotNumber} onChange={(event) => setLotNumber(event.target.value)} placeholder="LOT-2027-A1" />
              </Field>
              <Field label="Serial number" hint="For equipment only." optional className="sm:col-span-2">
                <input className="lh-input" value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} />
              </Field>
            </div>
          );
        }
        return (
          <>
            <FactList
              facts={[
                { label: 'Purchase order', value: order.poNumber },
                { label: 'Product', value: order.itemDescription },
                { label: 'Receiving now', value: `${quantity} of ${remaining} left` },
                { label: 'Lot number', value: lotNumber.toUpperCase() },
                ...(serialNumber ? [{ label: 'Serial number', value: serialNumber }] : []),
              ]}
            />
            <p className="text-ink-muted">Order, receipt and invoice must agree before payment.</p>
          </>
        );
      }}
    </StepForm>
  );
}

export const ReceivingReportModal: React.FC<ReceivingReportModalProps> = ({ isOpen, onClose, poList, initialPoId, onReceivePO }) => {
  const orders = selectReceivablePurchaseOrders(poList);
  return (
    <DialogFrame isOpen={isOpen} onClose={onClose} title="Receiving report" intro="Record what arrived against an approved purchase order." size="lg">
      {orders.length > 0 ? (
        <ReceivingForm onClose={onClose} orders={orders} initialPoId={initialPoId} onReceivePO={onReceivePO} />
      ) : (
        <>
          <DialogBody><p>No approved orders are waiting for delivery.</p></DialogBody>
          <DialogFooter><button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button></DialogFooter>
        </>
      )}
    </DialogFrame>
  );
};
