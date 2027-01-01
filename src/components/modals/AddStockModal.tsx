'use client';

import React, { useState } from 'react';
import { X, Package, Plus, Check, Calendar, MapPin, Building2 } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface AddStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStockBatch: (newStockItem: any) => void | Promise<boolean | void>;
}

export const AddStockModal: React.FC<AddStockModalProps> = ({
  isOpen,
  onClose,
  onAddStockBatch,
}) => {
  const [sku, setSku] = useState('ACC-CHEM-204');
  const [description, setDescription] = useState('Clinical Chemistry Metabolic Panel Kit');
  const [location, setLocation] = useState<'North Hub (PH)' | 'Central Depot (PH)'>('Central Depot (PH)');
  const [lotNumber, setLotNumber] = useState('LOT-2026-E1');
  const [expiryDate, setExpiryDate] = useState('2027-10-31');
  const [onHand, setOnHand] = useState(100);
  const [unit, setUnit] = useState('Kits');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !description.trim()) return;

    const formattedSku = sku.trim().toUpperCase();
    const qty = Number(onHand);

    const newStockItem = {
      id: `inv-${Date.now()}`,
      sku: formattedSku,
      description,
      location,
      lotNumber: lotNumber || 'LOT-2026-X1',
      expiryDate,
      onHand: qty,
      qty,
      reserved: 0,
      available: qty,
      unit: unit || 'Kits',
      status: 'NORMAL',
    };

    setIsSubmitting(true);
    try {
      const committed = await onAddStockBatch(newStockItem);
      if (committed === false) return;
    } finally {
      setIsSubmitting(false);
    }
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add stock batch or goods receipt"
      description="Log a new inventory arrival for the North Hub or Central Depot warehouse."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel p-6 space-y-6 text-sm font-semibold sm:p-8">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-rule pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-ledger-deep text-paper rounded-sm">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold uppercase tracking-wider text-ink">
                Add Stock Batch / Goods Receipt
              </h3>
              <p className="text-xs sm:text-sm text-ink-3 font-medium">Log a new inventory arrival for the North Hub or Central Depot warehouse</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close add stock batch" title="Close" className="modal-close cursor-pointer">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Stock Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-sm font-semibold">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addstockmodal-field-1" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">SKU / Barcode Code *</label>
              <input id="addstockmodal-field-1"
                type="text"
                placeholder="e.g. ACC-CHEM-204"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full bg-paper-2 border border-rule-strong text-ink font-mono font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep"
                required
              />
            </div>

            <div>
              <label htmlFor="addstockmodal-field-2" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Warehouse Location *</label>
              <select id="addstockmodal-field-2"
                value={location}
                onChange={(e) => setLocation(e.target.value as any)}
                className="w-full bg-paper-2 border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep cursor-pointer"
              >
                <option value="North Hub (PH)">North Hub (PH)</option>
                <option value="Central Depot (PH)">Central Depot (PH)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="addstockmodal-field-3" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Item Description *</label>
            <input id="addstockmodal-field-3"
              type="text"
              placeholder="e.g. Clinical Chemistry Metabolic Panel Kit"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-paper-2 border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addstockmodal-field-4" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Lot / Batch Number</label>
              <input id="addstockmodal-field-4"
                type="text"
                placeholder="LOT-2026-E1"
                value={lotNumber}
                onChange={(e) => setLotNumber(e.target.value)}
                className="w-full bg-paper-2 border border-rule-strong text-ink font-mono font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep"
              />
            </div>

            <div>
              <label htmlFor="addstockmodal-field-5" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">FEFO Expiry Date</label>
              <input id="addstockmodal-field-5"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full bg-paper-2 border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addstockmodal-field-6" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Batch Stock Quantity</label>
              <input id="addstockmodal-field-6"
                type="number"
                min="1"
                value={onHand}
                onChange={(e) => setOnHand(Number(e.target.value))}
                className="w-full bg-paper-2 border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep"
              />
            </div>

            <div>
              <label htmlFor="addstockmodal-field-7" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Unit of Measure</label>
              <input id="addstockmodal-field-7"
                type="text"
                placeholder="Kits, Boxes, Bottles"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-paper-2 border border-rule-strong text-ink font-bold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger-deep"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-rule hover:bg-rule-strong text-ink font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? 'Adding stock batch…' : 'Add stock batch'}</span>
            </button>
          </div>
        </form>
      </div>
    </AccessibleModal>
  );
};
