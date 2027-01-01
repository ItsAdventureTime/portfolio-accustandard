'use client';

import React, { useEffect, useState } from 'react';
import { X, FileText, Upload, CheckCircle2, FileCheck } from 'lucide-react';

import { CurrencyInputField } from '@/components/common/CurrencyInputField';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface VendorInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  poData?: any;
  onSaveInvoice?: (invoiceData: any) => void | Promise<boolean | void>;
}

export const VendorInvoiceModal: React.FC<VendorInvoiceModalProps> = ({
  isOpen,
  onClose,
  poData = {},
  onSaveInvoice,
}) => {
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [fileName, setFileName] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const amount = Number(poData?.totalAmount) || 0;
    setInvoiceNo('');
    setInvoiceDate('');
    setVendorName(poData?.supplier || poData?.vendorName || '');
    setInvoiceAmount(amount);
    setTaxAmount(amount * 0.12);
    setFileName('');
    setRemarks('');
  }, [poData]);

  if (!isOpen) return null;

  const poNo = poData?.poNumber || poData?.qrn || '';
  const hasPurchaseOrder = Boolean(poNo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPurchaseOrder || !fileName || !invoiceNo.trim() || !invoiceDate || invoiceAmount <= 0) return;
    if (onSaveInvoice) {
      setIsSubmitting(true);
      try {
        const committed = await onSaveInvoice({
          invoiceNo,
          invoiceDate,
          vendorName,
          poNo,
          amount: invoiceAmount,
          taxAmount,
          fileName,
          remarks,
          status: 'PENDING',
        });
        if (committed === false) return;
      } finally {
        setIsSubmitting(false);
      }
    }
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Vendor Invoice"
      description="Enter and preview invoice evidence linked to a selected purchase order."
      size="sm"
      contentClassName="text-ink"
    >
      <div className="modal-panel text-ink">
        {/* Header Block */}
        <div className="p-6 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-ledger text-paper rounded-sm shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-ink tracking-tight">
                  Record Vendor Invoice
                </h2>
                <span className="px-2.5 py-0.5 rounded-sm text-[11px] font-bold bg-ledger-soft text-ledger-deep border border-ledger-rule/80">
                  FR-010
                </span>
              </div>
              <p className="text-xs text-ink-3 font-medium mt-0.5">
                Linked Purchase Order: <strong className="text-ink">{poNo || 'No purchase order selected'}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Vendor Invoice Modal"
            className="p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-sm transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!hasPurchaseOrder ? (
          <div className="p-6 space-y-4 text-sm">
            <p className="rounded-sm border border-oxblood-rule bg-oxblood-soft p-4 font-medium text-oxblood-deep">
              Preview only: select a purchase order with a real record before entering invoice evidence.
            </p>
            <button type="button" onClick={onClose} className="w-full rounded-sm bg-ink px-4 py-3 text-sm font-bold text-paper">Close preview</button>
          </div>
        ) : <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm flex-1 bg-paper">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="vendorinvoicemodal-field-1" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Vendor Invoice Number <span className="text-oxblood-deep">*</span>
              </label>
              <input id="vendorinvoicemodal-field-1"
                type="text"
                required
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full bg-paper-2/80 border border-rule rounded-sm px-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
              />
            </div>
            <div>
              <label htmlFor="vendorinvoicemodal-field-2" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Invoice Date <span className="text-oxblood-deep">*</span>
              </label>
              <input id="vendorinvoicemodal-field-2"
                type="date"
                required
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full bg-paper-2/80 border border-rule rounded-sm px-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="vendorinvoicemodal-field-3" className="block text-xs font-semibold text-ink-2 mb-1.5">
              Supplier / Vendor Name <span className="text-oxblood-deep">*</span>
            </label>
            <input id="vendorinvoicemodal-field-3"
              type="text"
              required
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="w-full bg-paper-2/80 border border-rule rounded-sm px-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <CurrencyInputField
              label="Invoice Billed Amount"
              required
              value={invoiceAmount}
              onChange={(amt) => {
                setInvoiceAmount(amt);
                setTaxAmount(amt * 0.12);
              }}
            />
            <div>
              <label htmlFor="vendorinvoicemodal-field-4" className="block text-xs font-semibold text-ink-2 mb-1.5">
                VAT Component (12%)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 font-semibold text-xs">₱</span>
                <input id="vendorinvoicemodal-field-4"
                  type="number"
                  value={taxAmount}
                  onChange={(e) => setTaxAmount(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm pl-8 pr-3.5 py-2 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-ink-2 mb-1.5">
              Vendor Invoice Attachment (.pdf / .jpg) <span className="text-oxblood-deep">*</span>
            </span>
            <label className="border-2 border-dashed border-ledger-rule hover:border-ledger rounded-sm p-4 bg-ledger-soft/20 text-center space-y-2 transition cursor-pointer block">
              <Upload className="w-6 h-6 text-ledger mx-auto" />
              <input type="file" aria-label="Vendor invoice attachment" accept=".pdf,.jpg,.jpeg" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name || '')} />
              <div>
                {fileName ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-ledger-soft/80 text-ledger-deep font-semibold text-xs rounded-sm border border-ledger-rule">
                    <FileCheck className="w-3.5 h-3.5 text-ledger-deep" />
                    {fileName}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-ink">
                    Upload Official Vendor Invoice Document
                  </span>
                )}
              </div>
            </label>
          </div>

          <div>
            <label htmlFor="vendorinvoicemodalm-remarks" className="block text-xs font-semibold text-ink-2 mb-1.5">
              Accounting Notes / Remarks
            </label>
            <textarea id="vendorinvoicemodalm-remarks"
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
              className="px-5 py-2 bg-ledger hover:bg-ledger text-paper font-bold rounded-sm transition text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving vendor invoice…' : 'Save vendor invoice'}</span>
            </button>
          </div>
        </form>}
      </div>
    </AccessibleModal>
  );
};
