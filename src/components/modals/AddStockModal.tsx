'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { Field } from '@/components/common/Field';
import { CENTRAL_DEPOT, NORTH_HUB } from '@/lib/demoData';
import { todayIso } from '@/lib/workflow';

interface AddStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventoryList: any[];
  onAddStockBatch: (stock: any) => Promise<boolean>;
}

function StockForm({ onClose, inventoryList, onAddStockBatch }: Omit<AddStockModalProps, 'isOpen'>) {
  const products = inventoryList.filter((lot, index) => inventoryList.findIndex((item) => item.sku === lot.sku) === index);
  const [sku, setSku] = useState(products[0]?.sku ?? '');
  const [location, setLocation] = useState<string>(CENTRAL_DEPOT);
  const [lotNumber, setLotNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState(0);
  const product = products.find((item) => item.sku === sku);

  return (
    <StepForm
      steps={['Stock']}
      submitLabel="Add stock"
      onClose={onClose}
      validate={() => {
        if (!product) return 'Choose a product.';
        if (!lotNumber.trim() || !expiryDate) return 'Enter the lot number and the expiry date.';
        if (expiryDate <= todayIso()) return 'This lot has expired. Enter a later expiry date.';
        return Number.isInteger(quantity) && quantity > 0 ? null : 'Enter a whole quantity above zero.';
      }}
      onSubmit={() => onAddStockBatch({ ...product, location, lotNumber: lotNumber.trim().toUpperCase(), serialNumber: '', expiryDate, qty: quantity })}
    >
      {() => (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Product" className="sm:col-span-2">
            <select className="lh-input" value={sku} onChange={(event) => setSku(event.target.value)}>
              {products.map((item) => <option key={item.sku} value={item.sku}>{`${item.description} (${item.sku})`}</option>)}
            </select>
          </Field>
          <Field label="Location">
            <select className="lh-input" value={location} onChange={(event) => setLocation(event.target.value)}>
              <option>{CENTRAL_DEPOT}</option>
              <option>{NORTH_HUB}</option>
            </select>
          </Field>
          <Field label={`Quantity in ${String(product?.unit ?? 'units').toLowerCase()}`}>
            <input type="number" min="1" step="1" className="lh-input" value={quantity || ''} onChange={(event) => setQuantity(Number(event.target.value))} />
          </Field>
          <Field label="Lot number">
            <input className="lh-input" value={lotNumber} onChange={(event) => setLotNumber(event.target.value)} placeholder="LOT-2027-A1" />
          </Field>
          <Field label="Expiry date">
            <input type="date" className="lh-input" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} />
          </Field>
        </div>
      )}
    </StepForm>
  );
}

export const AddStockModal: React.FC<AddStockModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="Add stock" intro="Add a lot of a product you already carry. Receive ordered goods on the Receiving screen.">
    <StockForm {...props} />
  </DialogFrame>
);
