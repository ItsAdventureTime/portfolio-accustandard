'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CreditCard, Send, X } from 'lucide-react';
import { CurrencyInputField } from '@/components/common/CurrencyInputField';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface CreateRFPModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRFP: (newRFP: any) => void | Promise<boolean | void>;
}

export const CreateRFPModal: React.FC<CreateRFPModalProps> = ({ isOpen, onClose, onSubmitRFP }) => {
  const [step, setStep] = useState(1);
  const [payee, setPayee] = useState('ColdRoute Express Logistics');
  const [glAccount, setGlAccount] = useState('6100 - Freight & Delivery');
  const [description, setDescription] = useState('Cold-chain express shipping for hospital orders');
  const [amount, setAmount] = useState(16400);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rfpNumPreview] = useState(() => `RFP-2026-${Math.floor(1000 + Math.random() * 9000)}`);

  if (!isOpen) return null;

  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const handleNext = () => {
    if (step === 1 && !payee.trim()) return;
    if (step === 2 && (!description.trim() || amount <= 0)) return;
    setStep((current) => Math.min(3, current + 1));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!payee.trim() || !description.trim() || amount <= 0) return;
    const newRFP = {
      id: `rfp-${Date.now()}`,
      rfpNo: rfpNumPreview,
      payee,
      glAccount,
      description,
      amount: Number(amount),
      requestedBy: 'Hannah Brooks',
      attachmentUrl: `${payee.replace(/\s+/g, '_')}_Voucher_Attachment.pdf`,
      disbursementProof: null,
      status: 'PENDING_GM',
      ownerRole: 'General Manager',
    };
    setIsSubmitting(true);
    try {
      const committed = await onSubmitRFP(newRFP);
      if (committed !== false) {
        setStep(1);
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
      title="Create request for payment"
      description="Create a non-PO expense voucher routed through the approval chain."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel space-y-5 p-5 text-sm sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4"><div className="flex items-center gap-3"><div className="rounded-sm bg-ledger-deep p-3 text-paper"><CreditCard className="h-6 w-6" /></div><div><h2 className="text-base font-semibold tracking-tight sm:text-lg">Create request for payment</h2><p className="text-xs font-medium text-ink-3">Non-PO expense voucher routed through the approval chain.</p></div></div><button type="button" onClick={onClose} aria-label="Close request for payment wizard" className="min-h-[44px] min-w-[44px] rounded-full p-2 text-ink-3 hover:bg-paper-3 hover:text-ink-2"><X className="h-6 w-6" /></button></div>
        <div className="flex items-center gap-2" aria-label={`Request for payment wizard step ${step} of 3`}>{[1, 2, 3].map((item) => <span key={item} className={`h-2 flex-1 rounded-full ${item <= step ? 'bg-ledger-deep' : 'bg-rule'}`} />)}</div><div className="flex items-center justify-between text-xs font-semibold text-ink-3"><span className={step === 1 ? 'text-ledger-deep' : ''}>1. Document basics</span><span className={step === 2 ? 'text-ledger-deep' : ''}>2. Expense details</span><span className={step === 3 ? 'text-ledger-deep' : ''}>3. Review &amp; submit</span></div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Payee / vendor name *<input value={payee} onChange={(event) => setPayee(event.target.value)} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-bold text-ink" required /></label><label className="space-y-1.5 text-xs font-bold text-ink-2">GL account *<select value={glAccount} onChange={(event) => setGlAccount(event.target.value)} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-bold text-ink"><option>6100 - Freight &amp; Delivery</option><option>6200 - Utilities Expense</option><option>6300 - Professional &amp; Calibration Fees</option><option>6400 - Office Supplies</option><option>6500 - Maintenance &amp; Repairs</option></select></label></div><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-xs font-bold text-ink-2">Request date<input readOnly value={date} className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 text-sm font-semibold text-ink-3" /></label><label className="space-y-1.5 text-xs font-bold text-ink-2">Reference number<input readOnly value={rfpNumPreview} className="w-full rounded-sm border border-rule bg-paper-3 px-4 py-3 font-mono text-sm font-semibold text-ink-3" /></label></div></div>}
          {step === 2 && <div className="space-y-4"><label className="block space-y-1.5 text-xs font-bold text-ink-2">Disbursement purpose / description *<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full rounded-sm border border-rule-strong bg-paper-2 px-4 py-3 text-sm font-semibold text-ink" required /></label><CurrencyInputField label="Total voucher amount" required value={amount} onChange={setAmount} /><details className="rounded-sm border border-rule bg-paper-2 p-4"><summary className="cursor-pointer text-sm font-semibold text-ink">Advanced options</summary><label className="mt-3 block space-y-1.5 text-xs font-bold text-ink-2">Internal notes<textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} className="w-full rounded-sm border border-rule-strong bg-paper px-4 py-3 text-sm font-semibold text-ink" /></label></details></div>}
          {step === 3 && <div className="rounded-sm border border-rule bg-paper-2 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-ink-3">Review before routing</p><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs font-bold text-ink-3">Payee</dt><dd className="font-semibold">{payee}</dd></div><div><dt className="text-xs font-bold text-ink-3">Reference</dt><dd className="font-mono font-semibold">{rfpNumPreview}</dd></div><div><dt className="text-xs font-bold text-ink-3">GL account</dt><dd className="font-semibold">{glAccount}</dd></div><div><dt className="text-xs font-bold text-ink-3">Amount</dt><dd className="font-mono font-semibold">₱{amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd></div></dl><p className="mt-4 text-xs font-medium text-ink-3">{description}</p><details className="mt-3 rounded-sm border border-rule bg-paper p-3"><summary className="cursor-pointer text-xs font-semibold">Advanced options</summary><p className="mt-2 text-xs text-ink-3">{notes || 'No internal notes added.'}</p></details></div>}
          <div className="flex items-center justify-between gap-3 border-t border-rule pt-4"><button type="button" onClick={step === 1 ? onClose : () => setStep((current) => current - 1)} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-paper-3 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-rule">{step === 1 ? 'Cancel' : <><ChevronLeft className="h-4 w-4" /> Back</>}</button>{step < 3 ? <button type="button" onClick={handleNext} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ledger">Continue <ChevronRight className="h-4 w-4" /></button> : <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ledger-deep px-5 py-2.5 text-sm font-semibold text-paper disabled:opacity-60"><Send className="h-4 w-4 text-paper" /> {isSubmitting ? 'Submitting…' : 'Submit RFP voucher'}</button>}</div>
        </form>
      </div>
    </AccessibleModal>
  );
};
