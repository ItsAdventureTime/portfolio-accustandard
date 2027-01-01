'use client';

import React, { useState } from 'react';
import { X, Plus, Edit, Trash2, Package, Check, Barcode, MapPin, Tag } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

export interface ProductSKU {
  id: string;
  sku: string;
  description: string;
  location: 'North Hub (PH)' | 'Central Depot (PH)';
  lotNumber: string;
  expiryDate: string;
  onHand: number;
  reserved: number;
  unit: string;
  status: 'NORMAL' | 'NEAR_EXPIRY' | 'LOW_STOCK';
}

interface BarcodeProductManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ProductSKU[];
  onAddProduct: (newProduct: ProductSKU) => void;
  onUpdateProduct: (updatedProduct: ProductSKU) => void;
  onDeleteProduct: (productId: string) => void;
}

export const BarcodeProductManagerModal: React.FC<BarcodeProductManagerModalProps> = ({
  isOpen,
  onClose,
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form State
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<'North Hub (PH)' | 'Central Depot (PH)'>('Central Depot (PH)');
  const [lotNumber, setLotNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('2027-12-31');
  const [onHand, setOnHand] = useState(50);
  const [unit, setUnit] = useState('Kits');

  if (!isOpen) return null;

  const resetForm = () => {
    setSku('');
    setDescription('');
    setLocation('Central Depot (PH)');
    setLotNumber('');
    setExpiryDate('2027-12-31');
    setOnHand(50);
    setUnit('Kits');
    setEditingId(null);
    setIsAddingNew(false);
  };

  const handleStartEdit = (p: ProductSKU) => {
    setEditingId(p.id);
    setSku(p.sku);
    setDescription(p.description);
    setLocation(p.location);
    setLotNumber(p.lotNumber);
    setExpiryDate(p.expiryDate);
    setOnHand(p.onHand);
    setUnit(p.unit);
    setIsAddingNew(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !description.trim()) return;

    const formattedSku = sku.trim().toUpperCase();

    if (editingId) {
      const updated: ProductSKU = {
        id: editingId,
        sku: formattedSku,
        description,
        location,
        lotNumber: lotNumber || 'LOT-2026-X1',
        expiryDate,
        onHand: Number(onHand),
        reserved: 0,
        unit,
        status: onHand < 10 ? 'LOW_STOCK' : 'NORMAL',
      };
      onUpdateProduct(updated);
    } else {
      const newProd: ProductSKU = {
        id: `inv-${Date.now()}`,
        sku: formattedSku,
        description,
        location,
        lotNumber: lotNumber || 'LOT-2026-X1',
        expiryDate,
        onHand: Number(onHand),
        reserved: 0,
        unit,
        status: onHand < 10 ? 'LOW_STOCK' : 'NORMAL',
      };
      onAddProduct(newProd);
    }
    resetForm();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Barcode and product SKU manager"
      description="Add, revise, or delete barcode products used for scanner lookup."
      size="xl"
      contentClassName="text-ink"
    >
      <div className="modal-panel p-6 space-y-6 text-sm sm:p-8">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-rule pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-ledger-deep text-paper rounded-sm">
              <Barcode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-ink sm:text-lg">
                Barcode and product SKU manager
              </h3>
              <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">Add, revise, or delete barcode products for scanner lookup</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close barcode product manager" title="Close" className="modal-close cursor-pointer">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Add/Edit Product Form */}
        {(isAddingNew || editingId) ? (
          <form onSubmit={handleSave} className="bg-ledger-soft/50 p-5 rounded-sm border border-ledger-rule space-y-4 shrink-0 font-semibold">
            <div className="flex justify-between items-center pb-3 border-b border-ledger-rule">
              <span className="text-xs font-semibold text-ledger-deep">
                {editingId ? 'Revise product SKU' : 'Add barcode product SKU'}
              </span>
              <button type="button" onClick={resetForm} className="text-xs text-ink-3 hover:text-ink font-semibold cursor-pointer">
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-semibold">
              <div>
                <label htmlFor="barcodeproductmanagermodal-field-1" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">SKU / Barcode Code *</label>
                <input id="barcodeproductmanagermodal-field-1"
                  type="text"
                  placeholder="e.g. ACC-URIN-412"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full bg-paper border border-rule-strong text-ink font-mono font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger"
                  required
                />
              </div>

              <div>
                <label htmlFor="barcodeproductmanagermodal-field-2" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Warehouse Location</label>
                <select id="barcodeproductmanagermodal-field-2"
                  value={location}
                  onChange={(e) => setLocation(e.target.value as any)}
                  className="w-full bg-paper border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger cursor-pointer"
                >
                  <option value="North Hub (PH)">North Hub (PH)</option>
                  <option value="Central Depot (PH)">Central Depot (PH)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="barcodeproductmanagermodal-field-3" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Item Description *</label>
                <input id="barcodeproductmanagermodal-field-3"
                  type="text"
                  placeholder="e.g. 11-Parameter Urinalysis Test Strips, 100/canister"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-paper border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger"
                  required
                />
              </div>

              <div>
                <label htmlFor="barcodeproductmanagermodal-field-4" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Batch / Lot Number</label>
                <input id="barcodeproductmanagermodal-field-4"
                  type="text"
                  placeholder="LOT-2026-X1"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  className="w-full bg-paper border border-rule-strong text-ink font-mono font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger"
                />
              </div>

              <div>
                <label htmlFor="barcodeproductmanagermodal-field-5" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Expiry Date</label>
                <input id="barcodeproductmanagermodal-field-5"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full bg-paper border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger"
                />
              </div>

              <div>
                <label htmlFor="barcodeproductmanagermodal-field-6" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">On Hand Quantity</label>
                <input id="barcodeproductmanagermodal-field-6"
                  type="number"
                  value={onHand}
                  onChange={(e) => setOnHand(Number(e.target.value))}
                  className="w-full bg-paper border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger"
                  min="0"
                />
              </div>

              <div>
                <label htmlFor="barcodeproductmanagermodal-field-7" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Unit of Measure</label>
                <input id="barcodeproductmanagermodal-field-7"
                  type="text"
                  placeholder="Kits, Boxes, Packs"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-paper border border-rule-strong text-ink font-bold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-3 border-t border-ledger-rule">
              <button
                type="submit"
                className="px-6 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4 text-paper" />
                <span>{editingId ? 'Save Product Changes' : 'Add Barcode Product'}</span>
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAddingNew(true)}
            className="w-full py-3.5 px-5 bg-ledger-soft hover:bg-ledger border border-ledger-rule text-ledger-deep hover:text-paper font-semibold rounded-sm text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all shrink-0 cursor-pointer group"
          >
            <Plus className="w-5 h-5 text-ledger-deep group-hover:text-paper transition-colors" />
            <span>Add product SKU for barcode scanner</span>
          </button>
        )}

        {/* Product List Table */}
        <div className="flex-1 overflow-y-auto border border-rule rounded-sm">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-paper-3 sticky top-0 text-ink-2 font-medium border-b border-rule text-xs">
              <tr>
                <th scope="col" className="p-3.5">SKU / barcode</th>
                <th scope="col" className="p-3.5">Description</th>
                <th scope="col" className="p-3.5">Location</th>
                <th scope="col" className="p-3.5 text-right">Stock</th>
                <th scope="col" className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule font-semibold text-ink">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-ledger-soft/50 transition">
                  <td className="p-3.5 whitespace-nowrap">
                    <span className="font-semibold font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 px-3 py-1.5 rounded-sm text-xs sm:text-sm inline-flex items-center gap-1.5">
                      <Barcode className="w-4 h-4 text-ledger-deep shrink-0" />
                      <span>{p.sku}</span>
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-ink">{p.description}</td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span className="px-3 py-1 rounded-sm text-xs font-medium bg-paper-3 text-ink-2 border border-rule">
                      {p.location}
                    </span>
                  </td>
                  <td className="p-3.5 text-right font-mono font-semibold text-ink whitespace-nowrap">{p.onHand} {p.unit}</td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(p)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-ledger-rule p-2 text-ledger-deep transition hover:bg-ledger-soft cursor-pointer"
                        title="Edit SKU"
                        aria-label={`Edit SKU ${p.sku}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(p.id)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-oxblood-rule p-2 text-oxblood-deep transition hover:bg-oxblood-soft cursor-pointer"
                        title="Delete SKU"
                        aria-label={`Delete SKU ${p.sku}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="pt-4 flex justify-between items-center text-xs sm:text-sm text-ink-3 font-bold border-t border-rule shrink-0">
          <span className="font-mono text-ink">{products.length} active barcode SKUs registered</span>
          <button onClick={onClose} className="px-6 py-3 bg-ink hover:bg-ink-2 text-paper font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer">
            Close Manager
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
