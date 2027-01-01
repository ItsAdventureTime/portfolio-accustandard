'use client';

import React, { useState } from 'react';
import { AlertTriangle, Building2, ChevronLeft, ChevronRight, Send, ShieldAlert, X } from 'lucide-react';
import { CurrencyInputField } from '@/components/common/CurrencyInputField';
import { WorkflowStepper } from '@/components/common/WorkflowStepper';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface CreatePOModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventoryList: any[];
  onSubmitPO: (newPO: any) => void | Promise<boolean | void>;
  existingPOs?: any[];
}

const Progress: React.FC<{ step: number }> = ({ step }) => <div className="flex items-center gap-2" aria-label={`Purchase order wizard step ${step} of 3`}>{[1, 2, 3].map((item) => <span key={item} className={`h-2 flex-1 rounded-full ${item <= step ? 'bg-ledger-deep' : 'bg-rule'}`} />)}</div>;

export const CreatePOModal: React.FC<CreatePOModalProps> = ({ isOpen, onClose, inventoryList, onSubmitPO, existingPOs = [] }) => {
  const [step, setStep] = useState(1);
  const [vendorName, setVendorName] = useState('Kinetix BioReagents Corp.');
  const [selectedSku, setSelectedSku] = useState(inventoryList[0]?.sku || 'ACC-CULT-101');
  const [poQty, setPoQty] = useState(100);
  const [unitPrice, setUnitPrice] = useState(1420);
  const [linkedCustomerPO, setLinkedCustomerPO] = useState('');
  const [shortageReason, setShortageReason] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [poNumPreview] = useState(() => `PO-2026-${Math.floor(1000 + Math.random() * 9000)}`);

  if (!isOpen) return null;

  const selectedItem = inventoryList.find((item) => item.sku === selectedSku) || inventoryList[0];
  const isClass3 = Boolean(selectedItem?.itemClass?.includes('Class 3') || selectedSku === 'ACC-CHRO-905');
  const existingOpenPO = existingPOs.find((po) => po.sku === selectedSku && ['PENDING_RECEIVING', 'PENDING_ACCOUNTING', 'PARTIALLY_RECEIVED'].includes(po.status));
  const remainingQtyInOpenPO = existingOpenPO ? Math.max(0, existingOpenPO.poQty - (existingOpenPO.rrQtyReceived || 0)) : 0;
  const isCoveredByOpenPO = Boolean(existingOpenPO && remainingQtyInOpenPO >= poQty);
  const isShortageException = Boolean(existingOpenPO && remainingQtyInOpenPO > 0 && poQty > remainingQtyInOpenPO);
  const total = poQty * unitPrice;
  const orderDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const handleNext = () => {
    if (step === 1 && !vendorName.trim()) return;
    if (step === 2 && (poQty < 1 || unitPrice <= 0)) return;
    setStep((current) => Math.min(3, current + 1));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!vendorName.trim() || poQty < 1 || unitPrice <= 0) return;
    if (isClass3 && !linkedCustomerPO.trim()) {
      setErrorMessage('COSO Fraud Control Block: Class 3 (Short-Expiry / Special) items require an approved linked Customer PO before generating a supplier PO.');
      setStep(2);
      return;
    }
    if (isCoveredByOpenPO) {
      setErrorMessage(`AT-PO-001 Block: SKU ${selectedSku} is fully covered by open ${existingOpenPO.poNumber} (Remaining Qty: ${remainingQtyInOpenPO}). Creating a duplicate PO is prohibited.`);
      setStep(2);
      return;
    }
    if (isShortageException && !shortageReason.trim()) {
      setErrorMessage('AT-PO-002 Requirement: A shortage exception reason is mandatory when ordering beyond remaining open PO quantity.');
      setStep(2);
      return;
    }

    setErrorMessage(null);
    const newPO = {
      id: `po-${Date.now()}`,
      poNumber: poNumPreview,
      vendorName,
      itemDescription: selectedItem?.description || 'Medical Supply Kit',
      sku: selectedSku,
      itemClass: selectedItem?.itemClass || '',
      poQty,
      rrQtyReceived: 0,
      invoiceRef: 'Awaiting Receipt',
      totalAmount: total,
      linkedCustomerPO: isClass3 ? linkedCustomerPO : 'N/A',
      accountingApproved: false,
      gmApproved: false,
      boardApproved: false,
      isShortageException,
      shortageReason: isShortageException ? shortageReason : null,
      status: 'PENDING_ACCOUNTING',
      ownerRole: 'Bookkeeper',
    };

    setIsSubmitting(true);
    try {
      const committed = await onSubmitPO(newPO);
      if (committed !== false) {
        setStep(1);
        setErrorMessage(null);
        setNotes('');
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create purchase order"
      description="Route a purchase order to Accounting review and General Manager approval."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel space-y-5 p-5 text-sm sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4"><div className="flex items-center gap-3"><div className="rounded-sm bg-ledger-deep p-3 text-paper"><Building2 className="h-6 w-6" /></div><div><h2 className="text-base font-semibold tracking-tight sm:text-lg">Create purchase order</h2><p className="text-xs font-medium text-ink-3">Routes to Accounting review, then General Manager approval.</p></div></div><button type="button" onClick={onClose} aria-label="Close purchase order wizard" className="min-h-[44px] min-w-[44px] rounded-full p-2 text-ink-3 hover:bg-paper-3 hover:text-ink-2"><X className="h-6 w-6" /></button></div>
        <WorkflowStepper currentStep="PO" compact /><Progress step={step} /><div className="flex items-center justify-between text-xs font-semibold text-ink-3"><span className={step === 1 ? 'text-ledger-deep' : ''}>1. Document basics</span><span className={step === 2 ? 'text-ledger-deep' : ''}>2. Line items</span><span className={step === 3 ? 'text-ledger-deep' : ''}>3. Review &amp; submit</span></div>
        {errorMessage && <div id="purchase-order-error" role="alert" aria-live="assertive" aria-atomic="true" className="flex items-start gap-3 rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 text-xs font-bold text-oxblood-deep"><ShieldAlert className="h-5 w-5 shrink-0 text-oxblood-deep" /><span>{errorMessage}</span></div>}
        {existingOpenPO && <div className="space-y-2 rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 text-oxblood-deep"><div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider"><span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-oxblood-deep" />Open PO found for this SKU</span><span className="rounded-sm bg-oxblood-rule px-2.5 py-1">{existingOpenPO.poNumber}</span></div><div className="grid gap-2 text-xs font-semibold sm:grid-cols-4"><span>Supplier: <strong>{existingOpenPO.vendorName}</strong></span><span>Ordered: <strong>{existingOpenPO.poQty}</strong></span><span>Received: <strong>{existingOpenPO.rrQtyReceived || 0}</strong></span><span>Remaining: <strong className="text-oxblood-deep">{remainingQtyInOpenPO}</strong></span></div></div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Supplier / vendor name *<input value={vendorName} onChange={(event) => { setVendorName(event.target.value); setErrorMessage(null); }} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-bold text-ink" required /></label><label className="space-y-1.5 text-xs font-bold text-ink-2">Inventory item *<select value={selectedSku} onChange={(event) => { setSelectedSku(event.target.value); setErrorMessage(null); }} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-bold text-ink">{inventoryList.map((item) => <option key={item.id} value={item.sku}>{item.sku} — {item.description} ({item.location})</option>)}</select></label></div><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Order date<input readOnly value={orderDate} className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 text-sm font-semibold text-ink-3" /></label><label className="space-y-1.5 text-xs font-bold text-ink-2">Reference number<input readOnly value={poNumPreview} className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 font-mono text-sm font-semibold text-ink-3" /></label></div></div>}
          {step === 2 && <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">PO quantity *<input type="number" min="1" value={poQty} onChange={(event) => setPoQty(Math.max(1, Number(event.target.value)))} aria-describedby={errorMessage ? 'purchase-order-error' : undefined} aria-invalid={errorMessage ? true : undefined} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" /></label><CurrencyInputField label="Unit cost" value={unitPrice} onChange={setUnitPrice} /></div>{isClass3 && <label className="block space-y-1.5 rounded-sm border border-ledger-rule bg-ledger-soft p-4 text-xs font-semibold text-ledger-deep">Linked customer PO / contract number *<input value={linkedCustomerPO} onChange={(event) => setLinkedCustomerPO(event.target.value)} placeholder="e.g. CUST-PO-2026-88" aria-describedby={errorMessage ? 'purchase-order-error' : undefined} aria-invalid={errorMessage ? true : undefined} className="mt-1 w-full rounded-sm border border-ledger-rule bg-paper px-4 py-3 text-sm font-bold text-ink" required /></label>}{isShortageException && <label className="block space-y-1.5 rounded-sm border border-ledger-rule bg-ledger-soft p-4 text-xs font-semibold text-ledger-deep">Shortage exception justification *<input value={shortageReason} onChange={(event) => setShortageReason(event.target.value)} placeholder="Explain the demand exception" aria-describedby={errorMessage ? 'purchase-order-error' : undefined} aria-invalid={errorMessage ? true : undefined} className="mt-1 w-full rounded-sm border border-ledger-rule bg-paper px-4 py-3 text-sm font-bold text-ink" required /></label>}<details className="rounded-sm border border-rule bg-paper-2 p-4"><summary className="cursor-pointer text-sm font-semibold text-ink">Advanced options</summary><label className="mt-3 block space-y-1.5 text-xs font-bold text-ink-2">Internal notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} className="w-full rounded-sm border border-rule-strong bg-paper px-4 py-3 text-sm font-semibold text-ink" /></label></details><div className="flex items-center justify-between rounded-sm bg-ink p-4 text-paper"><span className="text-xs font-bold uppercase tracking-wider text-ink-4">Total purchase order value</span><span className="font-mono text-xl font-semibold text-ledger">₱{total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></div></div>}
          {step === 3 && <div className="rounded-sm border border-rule bg-paper-2 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-ink-3">Review before routing</p><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs font-bold text-ink-3">Supplier</dt><dd className="font-semibold">{vendorName}</dd></div><div><dt className="text-xs font-bold text-ink-3">Reference</dt><dd className="font-mono font-semibold">{poNumPreview}</dd></div><div><dt className="text-xs font-bold text-ink-3">Item / quantity</dt><dd className="font-semibold">{selectedItem?.description} · {poQty}</dd></div><div><dt className="text-xs font-bold text-ink-3">Total</dt><dd className="font-mono font-semibold">₱{total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd></div></dl><details className="mt-4 rounded-sm border border-rule bg-paper p-3"><summary className="cursor-pointer text-xs font-semibold">Advanced options</summary><p className="mt-2 text-xs font-medium text-ink-3">{isClass3 ? `Linked customer PO: ${linkedCustomerPO || 'Missing'}` : 'No special customer PO link required.'}{notes ? ` · ${notes}` : ''}</p></details></div>}
          <div className="flex items-center justify-between gap-3 border-t border-rule pt-4"><button type="button" onClick={step === 1 ? onClose : () => setStep((current) => current - 1)} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-paper-3 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-rule">{step === 1 ? 'Cancel' : <><ChevronLeft className="h-4 w-4" /> Back</>}</button>{step < 3 ? <button type="button" onClick={handleNext} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ledger">Continue <ChevronRight className="h-4 w-4" /></button> : <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper disabled:cursor-not-allowed disabled:opacity-60"><Send className="h-4 w-4 text-paper" /> {isSubmitting ? 'Submitting…' : 'Submit to Accounting'}</button>}</div>
        </form>
      </div>
    </AccessibleModal>
  );
};
