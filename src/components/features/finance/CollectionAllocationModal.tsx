'use client';

import React, { useState } from 'react';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { StatusTick } from '@/components/common/StatusTick';
import { X, CreditCard, CheckCircle2, ShieldCheck, DollarSign, Layers } from 'lucide-react';

interface CollectionAllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  collectionData?: any;
  onConfirmAllocation?: (allocationData: any) => void | Promise<boolean | void>;
}

export const CollectionAllocationModal: React.FC<CollectionAllocationModalProps> = ({
  isOpen,
  onClose,
  collectionData = {},
  onConfirmAllocation,
}) => {
  const paymentAmount = Number(collectionData?.amount) || 0;
  const checkNo = collectionData?.checkNo || '';
  const clientName = collectionData?.clientName || '';

  // Invoices eligible for allocation
  const [allocations, setAllocations] = useState<any[]>(() => Array.isArray(collectionData?.allocations) ? collectionData.allocations : []);

  if (!isOpen) return null;

  const totalAllocated = allocations.reduce((sum: number, item: any) => sum + Number(item.allocatedAmount || 0), 0);
  const unallocatedAmount = paymentAmount - totalAllocated;

  const handleAmountChange = (index: number, newAllocated: number) => {
    const updated = [...allocations];
    const item = updated[index];
    item.allocatedAmount = Math.min(newAllocated, item.invoiceAmount);
    item.remainingBalance = item.invoiceAmount - item.allocatedAmount;
    setAllocations(updated);
  };

  const handleSave = async () => {
    if (!collectionData || !checkNo || paymentAmount <= 0 || allocations.length === 0) return;
    if (onConfirmAllocation) {
      const committed = await onConfirmAllocation({
        checkNo,
        paymentAmount,
        totalAllocated,
        unallocatedAmount,
        allocations,
      });
      if (committed === false) return;
    }
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={Boolean(isOpen)}
      onClose={onClose}
      title="Collection payment allocation"
      description="Allocate a selected collection across actual open invoice rows."
      size="md"
      contentClassName="text-ink"
    >
      <div className="modal-panel text-ink">
        {/* Header Block Matching Screenshot 2 Design System */}
        <div className="p-6 sm:p-7 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-ledger-deep text-paper rounded-sm shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold tracking-[-0.015em] text-ink">
                Multi-invoice collection allocation (FR-020)
              </h2>
              <p className="text-xs sm:text-sm text-ink-3 font-semibold mt-0.5">
                Check Ref: <strong className="text-ink">{checkNo}</strong> &bull; Client: <strong className="text-ink">{clientName}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Allocation Modal"
            className="p-2 text-ink-3 hover:text-ink hover:bg-paper-3 rounded-full transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-5 text-xs sm:text-sm flex-1">
          {/* Payment Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-paper-2 border border-rule rounded-sm">
            <div>
              <span className="text-[10px] font-bold text-ink-3 uppercase block">Total Payment Received</span>
              <span className="font-mono font-semibold text-ink text-lg">₱{paymentAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-ink-3 uppercase block">Total Allocated Across Invoices</span>
              <span className="font-mono font-semibold text-ledger-deep text-lg">₱{totalAllocated.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-ink-3 uppercase block">Unallocated Balance</span>
              <span className={`font-mono font-semibold text-lg ${unallocatedAmount === 0 ? 'text-ledger-deep' : 'text-oxblood-deep'}`}>
                ₱{unallocatedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Invoice Allocation Table */}
            <div className="space-y-2">
            <h3 className="font-semibold text-xs uppercase text-ink-2 tracking-wider">
              Allocate Payment Across Open Client Invoices:
            </h3>
            <div className="overflow-x-auto border border-rule rounded-sm overflow-hidden">
              <table className="w-full text-left text-xs border-collapse font-semibold">
                <caption className="sr-only">Open invoices available for collection allocation</caption>
                <thead className="bg-paper-3 text-ink-2 font-bold border-b border-rule uppercase text-[10px]">
                  <tr>
                    <th scope="col" className="tick-gutter-cell"><span className="sr-only">Reconciliation mark</span></th>
                    <th scope="col" className="p-3">Sales Invoice No</th>
                    <th scope="col" className="p-3 text-right">Invoice Total</th>
                    <th scope="col" className="p-3 text-right">Allocated Payment (PHP)</th>
                    <th scope="col" className="p-3 text-right">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {allocations.length === 0 ? <tr><td colSpan={5} className="p-5 text-center font-medium text-ink-3">No open invoice rows are available for this collection.</td></tr> : allocations.map((item: any, idx: number) => (
                    <tr key={item.id} className="hover:bg-ledger-soft/40">
                      <td className="tick-gutter-cell"><StatusTick state={Number(item.remainingBalance) === 0 ? 'agreed' : 'pending'} /></td>
                      <td className="p-3 font-mono font-bold text-ink">{item.salesInvoiceNo}</td>
                      <td className="p-3 text-right font-mono text-ink-2">₱{item.invoiceAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                      <td className="p-3 text-right">
                        <input
                          type="number"
                          value={item.allocatedAmount}
                          onChange={(e) => handleAmountChange(idx, Number(e.target.value))}
                          className="w-28 bg-paper-2 border border-rule-strong rounded-sm px-2 py-1 font-mono font-bold text-right text-ledger-deep focus:ring-2 focus:ring-ledger focus:outline-none"
                        />
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-ink">
                        {item.remainingBalance === 0 ? (
                          <span className="text-ledger-deep font-semibold">₱0.00 (PAID)</span>
                        ) : (
                          `₱${item.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Actions Matching Screenshot 2 Design System */}
          <div className="pt-4 border-t border-rule flex justify-between items-center shrink-0">
            <span className="text-xs font-semibold text-ink-3">
              Rule FR-020: Partial allocations preserve exact remaining invoice balances on SOA.
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-rule hover:bg-rule-strong text-ink font-semibold rounded-sm transition text-xs sm:text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!collectionData || !checkNo || paymentAmount <= 0 || allocations.length === 0}
                className="px-6 py-2.5 bg-ledger-deep hover:bg-ledger text-paper font-semibold rounded-sm transition text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Apply payment allocation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AccessibleModal>
  );
};
