'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Lock, Send, X } from 'lucide-react';
import { CurrencyInputField } from '@/components/common/CurrencyInputField';
import { WorkflowStepper } from '@/components/common/WorkflowStepper';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface CreateQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventoryList: any[];
  onSubmitQuotation: (newQuote: any) => void | Promise<boolean | void>;
}

const WizardProgress: React.FC<{ step: number }> = ({ step }) => (
  <div className="flex items-center gap-2" aria-label={`Quotation wizard step ${step} of 3`}>
    {[1, 2, 3].map((item) => (
      <span key={item} className={`h-2 flex-1 rounded-full ${item <= step ? 'bg-ledger-deep' : 'bg-rule'}`} />
    ))}
  </div>
);

export const CreateQuotationModal: React.FC<CreateQuotationModalProps> = ({
  isOpen,
  onClose,
  inventoryList,
  onSubmitQuotation,
}) => {
  const [step, setStep] = useState(1);
  const [clientName, setClientName] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [address, setAddress] = useState('');
  const [selectedSku, setSelectedSku] = useState(inventoryList[0]?.sku || 'ACC-CULT-101');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(48600);
  const [notes, setNotes] = useState('');
  const [referencePreview] = useState(() => `QTN-2026-${Math.floor(1000 + Math.random() * 9000)}`);

  if (!isOpen) return null;

  const selectedItem = inventoryList.find((item) => item.sku === selectedSku) || inventoryList[0];
  const total = quantity * unitPrice;
  const quotationDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const handleNext = () => {
    if (step === 1 && (!clientName.trim() || !facilityName.trim())) return;
    if (step === 2 && (!selectedItem || quantity < 1 || unitPrice <= 0)) return;
    setStep((current) => Math.min(3, current + 1));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!clientName.trim() || !facilityName.trim() || !selectedItem || quantity < 1 || unitPrice <= 0) return;

    const newQuote = {
      id: `quote-${Date.now()}`,
      qrn: referencePreview,
      type: 'Sales Quotation',
      maker: 'Sales Officer',
      reviewerStatus: 'PENDING',
      gmStatus: 'PENDING',
      boardStatus: 'NOT_REQUIRED',
      totalAmount: total,
      totalPrice: total,
      clientName,
      clientFacility: facilityName,
      facilityName,
      clientAddress: address || 'Main Hospital Campus, Philippines',
      address: address || 'Main Hospital Campus, Philippines',
      itemDescription: selectedItem.description || 'Blood Culture Calibration Control Kit, 24 vials',
      sku: selectedSku,
      packaging: `${quantity} Box of ${selectedItem.onHand || 40}`,
      unitPrice,
      quantity,
      quotationDate,
      items: [{ id: `item-${Date.now()}`, description: selectedItem.description || 'Blood Culture Calibration Control Kit, 24 vials', packaging: `${quantity} Box of ${selectedItem.onHand || 40}`, unitPrice }],
    };

    const committed = await onSubmitQuotation(newQuote);
    if (committed === false) return;
    setStep(1);
    setClientName('');
    setFacilityName('');
    setAddress('');
    setNotes('');
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create sales quotation"
      description="Route a quotation through Marketing review, General Manager approval, and customer acceptance."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel space-y-5 p-5 text-sm sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-sm bg-oxblood p-3 text-paper"><FileText className="h-6 w-6" /></div>
            <div>
              <h2 className="text-base font-semibold tracking-tight sm:text-lg">Create sales quotation</h2>
              <p className="text-xs font-medium text-ink-3">Routes to Marketing review, General Manager approval, then customer acceptance.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close quotation wizard" className="min-h-[44px] min-w-[44px] rounded-full p-2 text-ink-3 transition hover:bg-paper-3 hover:text-ink-2"><X className="h-6 w-6" /></button>
        </div>

        <WorkflowStepper currentStep="RFQ" compact />
        <WizardProgress step={step} />
        <div className="flex items-center justify-between text-xs font-semibold text-ink-3"><span className={step === 1 ? 'text-ledger-deep' : ''}>1. Document basics</span><span className={step === 2 ? 'text-ledger-deep' : ''}>2. Line items</span><span className={step === 3 ? 'text-ledger-deep' : ''}>3. Review &amp; submit</span></div>

        <div className="flex items-center gap-3 rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 text-xs font-semibold text-oxblood-deep sm:text-sm"><Lock className="h-5 w-5 shrink-0 text-oxblood-deep" /><span>Submitting this quote reserves the selected stock item for 3 days.</span></div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-ink-2">Client contact name *<input value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder="e.g. Dr. Evelyn Harper" className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" required /></label>
                <label className="space-y-1.5 text-xs font-bold text-ink-2">Medical facility name *<input value={facilityName} onChange={(event) => setFacilityName(event.target.value)} placeholder="e.g. St. Claire General Hospital" className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" required /></label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-ink-2">Quotation date<input value={quotationDate} readOnly className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 text-sm font-semibold text-ink-3" /></label>
                <label className="space-y-1.5 text-xs font-bold text-ink-2">Reference number<input value={referencePreview} readOnly className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 font-mono text-sm font-semibold text-ink-3" /></label>
              </div>
              <details className="rounded-sm border border-rule bg-paper-2 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-ink">Advanced options</summary>
                <label className="mt-3 block space-y-1.5 text-xs font-bold text-ink-2">Delivery address<input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Defaults to Main Hospital Campus, Philippines" className="w-full rounded-sm border border-rule-strong bg-paper px-4 py-3 text-sm font-semibold text-ink" /></label>
              </details>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <label className="block space-y-1.5 text-xs font-bold text-ink-2">Search registered inventory<select value={selectedSku} onChange={(event) => setSelectedSku(event.target.value)} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-bold text-ink">{inventoryList.map((item) => <option key={item.id} value={item.sku}>{item.sku} — {item.description} ({item.onHand - item.reserved} available at {item.location})</option>)}</select></label>
              <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Order quantity<input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" /></label><CurrencyInputField label="Unit price" value={unitPrice} onChange={setUnitPrice} /></div>
              <details className="rounded-sm border border-rule bg-paper-2 p-4"><summary className="cursor-pointer text-sm font-semibold text-ink">Advanced options</summary><label className="mt-3 block space-y-1.5 text-xs font-bold text-ink-2">Internal notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} placeholder="Optional internal note" className="w-full rounded-sm border border-rule-strong bg-paper px-4 py-3 text-sm font-semibold text-ink" /></label></details>
              <div className="flex items-center justify-between rounded-sm bg-ink p-4 text-paper"><span className="text-xs font-bold uppercase tracking-wider text-ink-4">Total quotation value</span><span className="font-mono text-xl font-semibold text-ledger">₱{total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4"><div className="rounded-sm border border-rule bg-paper-2 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-ink-3">Ready to submit</p><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs font-bold text-ink-3">Client</dt><dd className="font-semibold text-ink">{clientName} · {facilityName}</dd></div><div><dt className="text-xs font-bold text-ink-3">Reference</dt><dd className="font-mono font-semibold text-ink">{referencePreview}</dd></div><div><dt className="text-xs font-bold text-ink-3">Item</dt><dd className="font-semibold text-ink">{selectedItem?.description}</dd></div><div><dt className="text-xs font-bold text-ink-3">Quantity / total</dt><dd className="font-semibold text-ink">{quantity} · ₱{total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd></div></dl></div><details className="rounded-sm border border-rule bg-paper-2 p-4"><summary className="cursor-pointer text-sm font-semibold text-ink">Advanced options</summary><p className="mt-3 text-xs font-medium text-ink-3">{notes || 'No internal notes added.'}</p></details></div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-rule pt-4"><button type="button" onClick={step === 1 ? onClose : () => setStep((current) => current - 1)} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-paper-3 px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-rule">{step === 1 ? 'Cancel' : <><ChevronLeft className="h-4 w-4" /> Back</>}</button>{step < 3 ? <button type="button" onClick={handleNext} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-ledger">Continue <ChevronRight className="h-4 w-4" /></button> : <button type="submit" className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-ledger"><Send className="h-4 w-4 text-paper" /> Submit for approval</button>}</div>
        </form>
      </div>
    </AccessibleModal>
  );
};
