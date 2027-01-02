'use client';

import React, { useState } from 'react';
import { DialogBody, DialogFooter, DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { Field } from '@/components/common/Field';

interface BarcodeProductManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: any[];
  /** False when the server holds the product list. It has no way to change barcodes yet. */
  canEdit: boolean;
  onSaveBarcode: (sku: string, barcode: string) => void;
  onFindInInventory: (sku: string) => void;
}

function BarcodeForm({ product, products, onSave, onClose }: { product: any; products: any[]; onSave: (barcode: string) => void; onClose: () => void }) {
  const [barcode, setBarcode] = useState(product.barcode ?? '');
  return (
    <StepForm
      steps={['Barcode']}
      submitLabel="Save barcode"
      onClose={onClose}
      validate={() => {
        const code = barcode.trim();
        if (!/^[0-9A-Za-z-]{6,20}$/.test(code)) return 'A barcode has 6 to 20 letters, digits, or hyphens.';
        const other = products.find((item) => item.sku !== product.sku && item.barcode === code);
        return other ? `${other.sku} already uses this barcode.` : null;
      }}
      onSubmit={() => onSave(barcode.trim())}
    >
      {() => (
        <Field label={`Barcode for ${product.sku}`} hint={product.description}>
          <input className="lh-input" value={barcode} onChange={(event) => setBarcode(event.target.value)} autoComplete="off" />
        </Field>
      )}
    </StepForm>
  );
}

function BarcodeList({ onClose, products, canEdit, onSaveBarcode, onFindInInventory }: Omit<BarcodeProductManagerModalProps, 'isOpen'>) {
  const [searchText, setSearchText] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const unique = products.filter((lot, index) => products.findIndex((item) => item.sku === lot.sku) === index);
  const query = searchText.trim().toLowerCase();
  const shown = unique.filter((item) => [item.sku, item.barcode, item.description].some((value) => String(value ?? '').toLowerCase().includes(query)));

  if (editing) {
    return <BarcodeForm product={editing} products={unique} onClose={() => setEditing(null)} onSave={(barcode) => onSaveBarcode(editing.sku, barcode)} />;
  }
  return (
    <>
      <DialogBody>
        <Field label="Find a product" optional>
          <input type="search" className="lh-input" placeholder="SKU, barcode, or name" value={searchText} onChange={(event) => setSearchText(event.target.value)} />
        </Field>
        {shown.length === 0 ? (
          <p>No products match this search.</p>
        ) : (
          <ul className="divide-y divide-line rounded-md border border-line">
            {shown.map((item) => (
              <li key={item.sku} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold">{item.description}</p>
                  <p className="text-ink-muted tabular-nums">{`${item.sku}, barcode ${item.barcode || 'not recorded'}`}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" className="lh-btn-secondary" aria-label={`Show stock of ${item.sku}`} onClick={() => onFindInInventory(item.sku)}>Show stock</button>
                  {canEdit && <button type="button" className="lh-btn-secondary" aria-label={`Change barcode of ${item.sku}`} onClick={() => setEditing(item)}>Change</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button>
      </DialogFooter>
    </>
  );
}

export const BarcodeProductManagerModal: React.FC<BarcodeProductManagerModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="Barcode list" intro="See which barcode belongs to which product." size="lg">
    <BarcodeList {...props} />
  </DialogFrame>
);
