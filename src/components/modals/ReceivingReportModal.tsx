'use client';

import React, { useState } from 'react';
import { AlertTriangle, Check, ChevronLeft, ChevronRight, PackageCheck, ShieldAlert, X } from 'lucide-react';
import { WorkflowStepper } from '@/components/common/WorkflowStepper';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface ReceivingReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  poList: any[];
  onReceivePO: (poId: string, receivedQty: number, details?: { batchNumber?: string; serialNumber?: string }) => void | Promise<boolean | void>;
}

export const ReceivingReportModal: React.FC<ReceivingReportModalProps> = ({ isOpen, onClose, poList, onReceivePO }) => {
  const pendingPOs = poList.filter((po) => po.rrQtyReceived < po.poQty);
  const [step, setStep] = useState(1);
  const [selectedPoId, setSelectedPoId] = useState(pendingPOs[0]?.id || poList[0]?.id || '');
  const [receivedQty, setReceivedQty] = useState(100);
  const [batchNumber, setBatchNumber] = useState('LOT-2026-REC-01');
  const [serialNumber, setSerialNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [hardBlockError, setHardBlockError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const selectedPO = poList.find((po) => po.id === selectedPoId) || poList[0];
  const maxAllowed = selectedPO ? selectedPO.poQty - selectedPO.rrQtyReceived : 0;
  const receiptDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const referencePreview = selectedPO ? `RR-${selectedPO.poNumber}` : 'RR-NEW';

  const handleNext = () => {
    if (step === 1 && !selectedPO) return;
    if (step === 2 && (receivedQty < 1 || receivedQty > maxAllowed)) return;
    setStep((current) => Math.min(3, current + 1));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedPO) return;
    if (selectedPO.rrQtyReceived + Number(receivedQty) > selectedPO.poQty) {
      setHardBlockError(`COSO Fraud Control HARD-BLOCK: Cannot receive ${receivedQty} units. Total would reach ${selectedPO.rrQtyReceived + Number(receivedQty)}, exceeding approved PO limit of ${selectedPO.poQty} units.`);
      setStep(2);
      return;
    }
    setHardBlockError(null);
    setIsSubmitting(true);
    try {
      const committed = await onReceivePO(selectedPO.id, Number(receivedQty), { batchNumber, serialNumber });
      if (committed !== false) {
        setStep(1);
        setHardBlockError(null);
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
      title="Enter receiving report"
      description="Verify goods receipt against the approved purchase order."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel space-y-5 p-5 text-sm sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4"><div className="flex items-center gap-3"><div className="rounded-sm bg-ledger-deep p-3 text-paper"><PackageCheck className="h-6 w-6" /></div><div><h2 className="text-base font-semibold tracking-tight sm:text-lg">Enter receiving report</h2><p className="text-xs font-medium text-ink-3">Verify goods receipt against the approved purchase order.</p></div></div><button type="button" onClick={onClose} aria-label="Close receiving report wizard" className="min-h-[44px] min-w-[44px] rounded-full p-2 text-ink-3 hover:bg-paper-3 hover:text-ink-2"><X className="h-6 w-6" /></button></div>
        <WorkflowStepper currentStep="RR" compact /><div className="flex items-center gap-2" aria-label={`Receiving report wizard step ${step} of 3`}>{[1, 2, 3].map((item) => <span key={item} className={`h-2 flex-1 rounded-full ${item <= step ? 'bg-ledger-deep' : 'bg-rule'}`} />)}</div><div className="flex items-center justify-between text-xs font-semibold text-ink-3"><span className={step === 1 ? 'text-ledger-deep' : ''}>1. Document basics</span><span className={step === 2 ? 'text-ledger-deep' : ''}>2. Receipt details</span><span className={step === 3 ? 'text-ledger-deep' : ''}>3. Review &amp; submit</span></div>
        <div className="flex items-center gap-3 rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 text-xs font-semibold text-oxblood-deep sm:text-sm"><ShieldAlert className="h-5 w-5 shrink-0 text-oxblood-deep" /><span>3-Way Match control: received quantity cannot exceed the approved PO quantity ({selectedPO?.poQty || 0} units).</span></div>
        {hardBlockError && <div id="receiving-report-error" role="alert" aria-live="assertive" aria-atomic="true" className="flex items-start gap-3 rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 text-xs font-bold text-oxblood-deep"><AlertTriangle className="h-5 w-5 shrink-0 text-oxblood-deep" /><span>{hardBlockError}</span></div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && <div className="space-y-4"><label className="block space-y-1.5 text-xs font-bold text-ink-2">Select purchase order *<select value={selectedPoId} onChange={(event) => { setSelectedPoId(event.target.value); setHardBlockError(null); const po = poList.find((item) => item.id === event.target.value); if (po) setReceivedQty(Math.max(1, po.poQty - po.rrQtyReceived)); }} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-bold text-ink">{poList.map((po) => <option key={po.id} value={po.id}>{po.poNumber} — {po.vendorName} ({po.itemDescription})</option>)}</select></label><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Receipt date<input readOnly value={receiptDate} className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 text-sm font-semibold text-ink-3" /></label><label className="space-y-1.5 text-xs font-bold text-ink-2">Reference number<input readOnly value={referencePreview} className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 font-mono text-sm font-semibold text-ink-3" /></label></div></div>}
          {step === 2 && <div className="space-y-4"><div className="grid gap-3 rounded-sm border border-rule bg-paper-2 p-4 text-sm font-semibold sm:grid-cols-2"><p><span className="block text-xs font-bold uppercase text-ink-3">Item</span><span className="font-semibold">{selectedPO?.itemDescription}</span></p><p><span className="block text-xs font-bold uppercase text-ink-3">Approved PO quantity</span><span className="font-semibold">{selectedPO?.poQty} units</span></p><p><span className="block text-xs font-bold uppercase text-ink-3">Previously received</span><span className="font-semibold">{selectedPO?.rrQtyReceived} units</span></p><p><span className="block text-xs font-bold uppercase text-ledger-deep">Remaining allowed</span><span className="font-semibold text-ledger-deep">{maxAllowed} units</span></p></div><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Quantity received *<input type="number" min="1" max={maxAllowed > 0 ? maxAllowed : selectedPO?.poQty || 100} value={receivedQty} onChange={(event) => { setReceivedQty(Number(event.target.value)); setHardBlockError(null); }} aria-describedby={hardBlockError ? 'receiving-report-error' : undefined} aria-invalid={hardBlockError ? true : undefined} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" required /></label><label className="space-y-1.5 text-xs font-bold text-ink-2">Batch / lot number<input value={batchNumber} onChange={(event) => setBatchNumber(event.target.value)} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" /></label></div><details className="rounded-sm border border-rule bg-paper-2 p-4"><summary className="cursor-pointer text-sm font-semibold text-ink">Advanced options</summary><label className="mt-3 block space-y-1.5 text-xs font-bold text-ink-2">Equipment serial number<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} placeholder="Optional for equipment" className="w-full rounded-sm border border-rule-strong bg-paper px-4 py-3 text-sm font-semibold text-ink" /></label><label className="mt-3 block space-y-1.5 text-xs font-bold text-ink-2">Internal notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} className="w-full rounded-sm border border-rule-strong bg-paper px-4 py-3 text-sm font-semibold text-ink" /></label></details></div>}
          {step === 3 && <div className="rounded-sm border border-rule bg-paper-2 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-ink-3">Review goods receipt</p><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs font-bold text-ink-3">Purchase order</dt><dd className="font-mono font-semibold">{selectedPO?.poNumber}</dd></div><div><dt className="text-xs font-bold text-ink-3">Reference</dt><dd className="font-mono font-semibold">{referencePreview}</dd></div><div><dt className="text-xs font-bold text-ink-3">Quantity</dt><dd className="font-semibold">{receivedQty} of {selectedPO?.poQty} units</dd></div><div><dt className="text-xs font-bold text-ink-3">Batch / lot</dt><dd className="font-mono font-semibold">{batchNumber || 'Not provided'}</dd></div></dl><details className="mt-4 rounded-sm border border-rule bg-paper p-3"><summary className="cursor-pointer text-xs font-semibold">Advanced options</summary><p className="mt-2 text-xs text-ink-3">{serialNumber || 'No serial number provided.'}{notes ? ` · ${notes}` : ''}</p></details></div>}
          <div className="flex items-center justify-between gap-3 border-t border-rule pt-4"><button type="button" onClick={step === 1 ? onClose : () => setStep((current) => current - 1)} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-paper-3 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-rule">{step === 1 ? 'Cancel' : <><ChevronLeft className="h-4 w-4" /> Back</>}</button>{step < 3 ? <button type="button" onClick={handleNext} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ledger">Continue <ChevronRight className="h-4 w-4" /></button> : <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper disabled:opacity-60"><Check className="h-4 w-4" /> {isSubmitting ? 'Submitting…' : 'Confirm goods receipt'}</button>}</div>
        </form>
      </div>
    </AccessibleModal>
  );
};
