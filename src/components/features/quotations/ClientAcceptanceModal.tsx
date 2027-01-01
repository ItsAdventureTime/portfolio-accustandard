'use client';

import React, { useState } from 'react';
import { X, Upload, FileCheck, CheckCircle2, ShieldCheck } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface ClientAcceptanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotationData?: any;
  onConfirmAcceptance?: (evidenceData: any) => void | Promise<boolean | void>;
}

export const ClientAcceptanceModal: React.FC<ClientAcceptanceModalProps> = ({
  isOpen,
  onClose,
  quotationData,
  onConfirmAcceptance,
}) => {
  const [clientApprover, setClientApprover] = useState('');
  const [approvalDate, setApprovalDate] = useState('');
  const [clientPONumber, setClientPONumber] = useState('');
  const [remarks, setRemarks] = useState('');
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const quotationId = quotationData?.id || quotationData?.qrn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotationId || !fileName || !clientApprover.trim() || !approvalDate || !clientPONumber.trim()) return;
    setIsSubmitting(true);
    try {
      const committed = onConfirmAcceptance
        ? await onConfirmAcceptance({
            quotationId,
            clientApprover,
            approvalDate,
            clientPONumber,
            remarks,
            fileName,
            status: 'CLIENT_ACCEPTED',
          })
        : true;
      if (committed === false) return;
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccessibleModal
      isOpen={Boolean(isOpen)}
      onClose={onClose}
      title="Record client acceptance evidence"
      description="Record signed client acceptance evidence and enable fulfillment."
      size="sm"
      contentClassName="text-ink"
    >
      <div className="modal-panel text-ink">
        {/* Header Block */}
        <div className="p-6 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-ledger text-paper rounded-sm shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-ink tracking-tight">
                  Record Client Acceptance Evidence
                </h2>
              </div>
              <p className="text-xs text-ink-3 font-medium mt-0.5">
                Sales Quote: <strong className="text-ink">{quotationData?.qrn || 'No quotation selected'}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Client Acceptance Modal"
            className="p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-sm transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!quotationId ? <div className="p-6 space-y-4 text-sm"><p className="rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 font-medium text-oxblood-deep">Preview only: select a real quotation before entering acceptance evidence.</p><button type="button" onClick={onClose} className="w-full rounded-sm bg-ink px-4 py-3 font-bold text-paper">Close preview</button></div> : <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm flex-1 bg-paper">
          <div className="p-3.5 bg-oxblood-soft/80 border border-oxblood-rule/80 rounded-sm text-xs text-oxblood-deep font-medium space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-oxblood-deep">
              <ShieldCheck className="w-4 h-4 text-oxblood-deep shrink-0" />
              <span>Fulfillment Requirement:</span>
            </div>
            <p className="text-ink-2 leading-relaxed">
              Order fulfillment (Delivery Receipt and stock release) requires uploaded proof of signed client acceptance.
            </p>
          </div>

          <div>
            <label htmlFor="clientacceptancemodal-field-1" className="block text-xs font-semibold text-ink-2 mb-1.5">
              Client Approver / Contact Person <span className="text-oxblood-deep">*</span>
            </label>
            <input id="clientacceptancemodal-field-1"
              type="text"
              required
              value={clientApprover}
              onChange={(e) => setClientApprover(e.target.value)}
              className="w-full bg-paper-2/80 border border-rule rounded-sm px-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="clientacceptancemodal-field-2" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Client Approval Date <span className="text-oxblood-deep">*</span>
              </label>
              <input id="clientacceptancemodal-field-2"
                type="date"
                required
                value={approvalDate}
                onChange={(e) => setApprovalDate(e.target.value)}
                className="w-full bg-paper-2/80 border border-rule rounded-sm px-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
              />
            </div>
            <div>
              <label htmlFor="clientacceptancemodal-field-3" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Client PO / Ref Number <span className="text-oxblood-deep">*</span>
              </label>
              <input id="clientacceptancemodal-field-3"
                type="text"
                required
                value={clientPONumber}
                onChange={(e) => setClientPONumber(e.target.value)}
                className="w-full bg-paper-2/80 border border-rule rounded-sm px-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-ink-2 mb-1.5">
              Signed Evidence Attachment (.pdf / .jpg)
            </span>
            <label className="border-2 border-dashed border-ledger-rule hover:border-ledger rounded-sm p-4 bg-ledger-soft/20 text-center space-y-2 transition cursor-pointer block">
              <Upload className="w-6 h-6 text-ledger-deep mx-auto" />
              <input type="file" aria-label="Signed evidence attachment" accept=".pdf,.png,.jpg,.jpeg" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name || '')} />
              <div>
                {fileName ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-ledger-soft/80 text-ledger-deep font-semibold text-xs rounded-sm border border-ledger-rule">
                    <FileCheck className="w-3.5 h-3.5 text-ledger-deep" />
                    {fileName}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-ink">
                    Click or drag signed quotation / client PO document here
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-3 font-medium">Max size 25MB &bull; PDF, PNG, JPG supported</p>
            </label>
          </div>

          <div>
            <label htmlFor="clientacceptancemodal-field-4" className="block text-xs font-semibold text-ink-2 mb-1.5">
              Approval Remarks / Special Conditions
            </label>
            <textarea id="clientacceptancemodal-field-4"
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full bg-paper-2/80 border border-rule rounded-sm p-3 text-xs font-medium text-ink focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-rule flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-paper border border-rule hover:bg-paper-3 text-ink-2 font-semibold rounded-sm transition text-xs sm:text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-ledger hover:bg-ledger text-paper font-bold rounded-sm transition text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Recording acceptance…' : 'Record client acceptance'}</span>
            </button>
          </div>
        </form>}
      </div>
    </AccessibleModal>
  );
};
