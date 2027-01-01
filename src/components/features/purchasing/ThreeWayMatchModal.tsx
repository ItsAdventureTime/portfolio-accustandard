'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, FileText, Package, FileCheck, ArrowRight } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface ThreeWayMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  poData?: any;
  vendorInvoice?: any;
  onConfirmVerification?: (matchData: any) => void | Promise<boolean | void>;
}

export const ThreeWayMatchModal: React.FC<ThreeWayMatchModalProps> = ({
  isOpen,
  onClose,
  poData,
  vendorInvoice,
  onConfirmVerification,
}) => {
  const [isVerifying, setIsVerifying] = useState(false);
  if (!isOpen) return null;

  const poNo = poData?.poNumber || poData?.qrn || '';
  const supplier = poData?.supplier || poData?.vendorName || '';
  const poAmount = Number(poData?.totalAmount);
  const poQty = Number(poData?.poQty);
  const grQty = Number(poData?.rrQtyReceived);
  const grNo = poData?.receivingReportNo || poData?.goodsReceiptNo || '';
  const invNo = vendorInvoice?.invoiceNo || vendorInvoice?.invoiceNumber || '';
  const invAmount = Number(vendorInvoice?.amount ?? vendorInvoice?.totalAmount);
  const invAttachment = vendorInvoice?.fileName || vendorInvoice?.attachmentName || vendorInvoice?.attachmentUrl || '';
  const hasPurchaseOrder = Boolean(poNo);
  const hasGoodsReceipt = Number.isFinite(grQty) && grQty > 0;
  const hasVendorInvoice = Boolean(invNo && Number.isFinite(invAmount) && invAmount > 0);
  const hasCompleteEvidence = hasPurchaseOrder && hasGoodsReceipt && hasVendorInvoice;
  const quantityVariance = Number.isFinite(poQty) && poQty > 0 ? poQty - grQty : null;
  const amountVariance = Number.isFinite(poAmount) && Number.isFinite(invAmount) ? poAmount - invAmount : null;
  const evidenceMissing = [
    !hasPurchaseOrder && 'approved purchase order',
    !hasGoodsReceipt && 'posted goods receipt',
    !hasVendorInvoice && 'vendor invoice',
  ].filter(Boolean).join(', ');

  const handleVerify = async () => {
    if (!hasCompleteEvidence || (quantityVariance !== null && quantityVariance !== 0) || (amountVariance !== null && amountVariance !== 0)) return;
    if (onConfirmVerification) {
      setIsVerifying(true);
      try {
        const committed = await onConfirmVerification({
          poNo,
          grNo,
          invNo,
          status: 'VERIFIED_MATCH',
          matchedAt: new Date().toISOString(),
        });
        if (committed === false) return;
      } finally {
        setIsVerifying(false);
      }
    }
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="3-Way Match Reconciliation Engine"
      description="Review purchase order, goods receipt, and vendor invoice evidence before verification."
      size="md"
      contentClassName="text-ink"
    >
      <div className="modal-panel text-ink">
        {/* Header Block */}
        <div className="p-6 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-ledger text-paper rounded-sm shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="three-way-match-title" className="text-lg font-bold text-ink tracking-tight">
                  3-Way Match Reconciliation Engine
                </h2>
                <span className="px-2.5 py-0.5 rounded-sm text-[11px] font-bold bg-ledger-soft text-ledger-deep border border-ledger-rule/80">
                  FR-011
                </span>
              </div>
              <p className="text-xs text-ink-3 font-medium mt-0.5">
                PO Reference: <strong className="text-ink">{poNo || 'No purchase order selected'}</strong> {supplier && <>&bull; Vendor: <strong className="text-ink">{supplier}</strong></>}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close 3-Way Match Modal"
            className="p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-sm transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-sm flex-1 bg-paper">
          {/* 3 Document Comparison Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Document 1: Approved PO */}
            <div className="bg-paper-2/70 p-4 rounded-sm border border-rule/80 space-y-2.5">
              <div className="flex items-center gap-2 text-ledger-deep font-bold text-xs">
                <FileText className="w-4 h-4 text-ledger" />
                <span>1. Approved PO</span>
              </div>
              <p className="font-bold text-ink text-sm">{poNo || 'No approved PO selected'}</p>
              <div className="text-xs text-ink-3 space-y-1 font-medium">
                <p>Qty Ordered: <strong className="text-ink">{Number.isFinite(poQty) ? `${poQty} units` : 'Unavailable'}</strong></p>
                <p>PO Amount: <strong className="text-ink">{Number.isFinite(poAmount) ? `₱${poAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Unavailable'}</strong></p>
              </div>
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${hasPurchaseOrder ? 'bg-ledger-soft/80 text-ledger-deep border border-ledger-rule' : 'bg-oxblood-soft text-oxblood-deep border border-oxblood-rule'}`}>
                {hasPurchaseOrder ? <><CheckCircle2 className="w-3 h-3 text-ledger-deep" /> Selected PO record</> : 'Missing PO evidence'}
              </span>
            </div>

            {/* Document 2: Posted Goods Receipt */}
            <div className="bg-paper-2/70 p-4 rounded-sm border border-rule/80 space-y-2.5">
              <div className="flex items-center gap-2 text-ledger-deep font-bold text-xs">
                <Package className="w-4 h-4 text-ledger-deep" />
                <span>2. Goods Receipt</span>
              </div>
              <p className="font-bold text-ink text-sm">{grNo || (hasGoodsReceipt ? 'Receiving report linked to PO' : 'No goods receipt selected')}</p>
              <div className="text-xs text-ink-3 space-y-1 font-medium">
                <p>Qty Received: <strong className="text-ink">{hasGoodsReceipt ? `${grQty} units` : 'Unavailable'}</strong></p>
                <p>Warehouse: <strong className="text-ink">{poData?.warehouse || 'Unavailable'}</strong></p>
              </div>
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${hasGoodsReceipt ? 'bg-ledger-soft/80 text-ledger-deep border border-ledger-rule' : 'bg-oxblood-soft text-oxblood-deep border border-oxblood-rule'}`}>
                {hasGoodsReceipt ? <><CheckCircle2 className="w-3 h-3 text-ledger-deep" /> Receipt available</> : 'Missing goods receipt'}
              </span>
            </div>

            {/* Document 3: Vendor Invoice */}
            <div className={`p-4 rounded-sm border space-y-2.5 ${hasVendorInvoice ? 'bg-paper-2/70 border-rule/80' : 'bg-oxblood-soft/60 border-oxblood-rule'}`}>
              <div className="flex items-center gap-2 text-ledger-deep font-bold text-xs">
                <FileCheck className="w-4 h-4 text-ledger" />
                <span>3. Vendor Invoice</span>
              </div>
              <p className="font-bold text-ink text-sm">{invNo || 'No vendor invoice selected'}</p>
              <div className="text-xs text-ink-3 space-y-1 font-medium">
                <p>Invoice Amount: <strong className="text-ink">{hasVendorInvoice ? `₱${invAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Unavailable'}</strong></p>
                <p>Attachment: <strong className="text-ledger">{invAttachment || 'Unavailable'}</strong></p>
              </div>
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${hasVendorInvoice ? 'bg-ledger-soft/80 text-ledger-deep border border-ledger-rule' : 'bg-oxblood-soft text-oxblood-deep border border-oxblood-rule'}`}>
                {hasVendorInvoice ? <><CheckCircle2 className="w-3 h-3 text-ledger-deep" /> Invoice preview available</> : 'Missing invoice evidence'}
              </span>
            </div>
          </div>

          {/* Variance Analysis Box */}
          <div className={`p-4 rounded-sm space-y-2 ${hasCompleteEvidence ? 'bg-ledger-soft/60 border border-ledger-rule' : 'bg-oxblood-soft/70 border border-oxblood-rule'}`}>
            <div className={`flex items-center gap-2 font-bold text-sm ${hasCompleteEvidence ? 'text-ledger-deep' : 'text-oxblood-deep'}`}>
              {hasCompleteEvidence ? <CheckCircle2 className="w-5 h-5 text-ledger-deep shrink-0" /> : <FileCheck className="w-5 h-5 text-oxblood-deep shrink-0" />}
              <span>{hasCompleteEvidence ? 'Evidence complete — variance can be reviewed.' : `Preview only — missing ${evidenceMissing}.`}</span>
            </div>
            {hasCompleteEvidence && <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-medium text-ink-2 pt-1">
              <div>Quantity variance: <strong className={quantityVariance === 0 ? 'text-ledger-deep' : 'text-oxblood-deep'}>{quantityVariance === null ? 'Unavailable' : `${quantityVariance} units`}</strong></div>
              <div>Unit price variance: <strong className="text-ink-2">Not calculated</strong></div>
              <div>Amount variance: <strong className={amountVariance === 0 ? 'text-ledger-deep' : 'text-oxblood-deep'}>{amountVariance === null ? 'Unavailable' : `₱${amountVariance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}</strong></div>
            </div>}
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-rule flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <span className="text-xs font-medium text-ink-3">
              Rule FR-011: Verified status requires PO + GR + Vendor Invoice.
            </span>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-paper border border-rule hover:bg-paper-3 text-ink-2 font-semibold rounded-sm transition text-xs sm:text-sm cursor-pointer flex-1 sm:flex-initial"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleVerify}
                disabled={isVerifying || !hasCompleteEvidence || quantityVariance !== 0 || amountVariance !== 0}
                className="px-5 py-2 bg-ledger hover:bg-ledger text-paper font-bold rounded-sm transition text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer flex-1 sm:flex-initial disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isVerifying ? 'Verifying…' : 'Verify match'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AccessibleModal>
  );
};
