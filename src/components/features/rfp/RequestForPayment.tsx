'use client';

import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  Landmark,
  CheckCircle2,
  Clock,
  X,
  FileText,
  Eye,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { StatusTick } from '@/components/common/StatusTick';

interface RequestForPaymentProps {
  rfpList: any[];
  dataState?: 'loading' | 'live' | 'offline';
  onOpenAddRFP: () => void;
  onReleaseRFP?: (id: string, bank: string, refNo: string) => void | Promise<boolean | void>;
}

export const RequestForPayment: React.FC<RequestForPaymentProps> = ({
  rfpList,
  dataState = 'loading',
  onOpenAddRFP,
  onReleaseRFP,
}) => {
  const releaseEligibleStatuses = new Set(['APPROVED', 'APPROVED_BOARD', 'PENDING_BANK_RELEASING']);
  const canRelease = (rfp: any) => releaseEligibleStatuses.has(String(rfp?.status || '').toUpperCase());
  const releaseBlockReason = (rfp: any) => {
    const status = String(rfp?.status || '').toUpperCase();
    if (!rfp?.id || !rfp?.rfpNo || !rfp?.payee || Number(rfp?.amount) <= 0) return 'Incomplete voucher data';
    if (status === 'REJECTED') return 'Rejected voucher';
    if (status === 'OVERDUE') return 'Overdue voucher';
    if (status === 'DISBURSED_PAID') return 'Already disbursed';
    if (status === 'PENDING' || status === 'PENDING_APPROVAL') return 'Awaiting approval';
    if (!canRelease(rfp)) return 'Not eligible for bank release';
    return '';
  };
  const [releasingRfp, setReleasingRfp] = useState<any | null>(null);
  const [inspectingRfp, setInspectingRfp] = useState<any | null>(null);
  const [bankSource, setBankSource] = useState('');
  const [refNo, setRefNo] = useState('');
  const [releaseValidationError, setReleaseValidationError] = useState<string | null>(null);

  const handleConfirmRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!releasingRfp) return;
    if (!bankSource.trim() || !refNo.trim()) {
      setReleaseValidationError('Enter the bank source and check or online reference number before continuing.');
      return;
    }
    setReleaseValidationError(null);
    if (onReleaseRFP) {
      const committed = await onReleaseRFP(releasingRfp.id, bankSource, refNo);
      if (committed === false) return;
    }
    setReleasingRfp(null);
  };

  return (
    <div className="feature-module space-y-6 text-ink">
      {/* Module Title & Actions Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-ledger-deep" />
            Requests for payment
          </h2>
          <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
            GL Chart of Accounts Picklist &bull; Disbursement Approval Chain &bull; Bank Releasing
          </p>
          {dataState === 'offline' && <p className="mt-2 text-xs font-semibold text-oxblood-deep">Offline demo preview — release actions remain unavailable unless the record is backend-eligible.</p>}
        </div>

        <button
          onClick={onOpenAddRFP}
          className="w-full sm:w-auto px-5 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create RFP voucher</span>
        </button>
      </div>

      {/* Live RFP Vouchers Table */}
      <div className="wayfinding-card overflow-hidden">
        <div className="block sm:hidden text-[11px] text-ink-3 font-semibold text-center py-1.5 bg-paper-3/90 border-b border-rule uppercase tracking-wider">
          &larr; Swipe table horizontally for details &rarr;
        </div>
        <div className="table-responsive-wrapper">
          <table className="wayfinding-grid w-full text-left text-sm border-collapse">
            <caption className="sr-only">Requests for payment and bank release eligibility</caption>
            <thead className="bg-paper-2 text-ink-2 font-medium border-b border-rule text-xs">
              <tr>
                <th scope="col" className="tick-gutter-cell"><span className="sr-only">Disbursement mark</span></th>
                <th scope="col" className="p-4">RFP voucher ID</th>
                <th scope="col" className="p-4">Payee / vendor</th>
                <th scope="col" className="p-4">Date</th>
                <th scope="col" className="p-4 text-center">Status</th>
                <th scope="col" className="p-4 text-right">Amount</th>
                <th scope="col" className="p-4 text-center">Primary action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule font-medium text-ink">
              {rfpList.map((rfp) => (
                <tr
                  key={rfp.id}
                  className="transition group"
                >
                  <td className="tick-gutter-cell"><StatusTick state={rfp.status === 'DISBURSED_PAID' ? 'agreed' : canRelease(rfp) ? 'pending' : 'rejected'} /></td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => setInspectingRfp(rfp)}
                      className="font-semibold font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs sm:text-sm flex items-center gap-1.5 transition-all group cursor-pointer"
                      title="Click to inspect expense voucher & GL account details"
                    >
                      <FileText className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                      <span>{rfp.rfpNo}</span>
                      <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5 opacity-80 group-hover:opacity-100" />
                    </button>
                  </td>
                  <td className="p-4 font-bold text-ink">{rfp.payee}</td>
                  <td className="p-4 text-xs font-semibold text-ink-2">{rfp.createdAt || rfp.requestedDate || '—'}</td>
                  <td className="p-4 text-center">
                    {rfp.status === 'DISBURSED_PAID' ? <span className="inline-flex rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1.5 text-xs font-medium text-ledger-deep">Paid</span> : canRelease(rfp) ? <span className="inline-flex rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1.5 text-xs font-medium text-ledger-deep">Ready for release</span> : <span className="inline-flex rounded-sm border border-oxblood-rule bg-oxblood-soft px-3 py-1.5 text-xs font-medium text-oxblood-deep">Blocked</span>}
                  </td>
                  <td className="p-4 text-right font-mono font-semibold text-ink">
                    ₱{Number(rfp.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 text-center">
                    {canRelease(rfp) ? (
                      <button type="button" onClick={() => setReleasingRfp(rfp)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm bg-ledger-deep px-3 py-2 text-xs font-semibold text-paper transition hover:bg-ledger"><Landmark className="w-3.5 h-3.5" /> {dataState === 'live' ? 'Release fund' : 'Preview release'}</button>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <button type="button" onClick={() => setInspectingRfp(rfp)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-rule bg-paper-2 px-3 py-2 text-xs font-bold text-ink-2 hover:bg-paper-3"><Eye className="h-4 w-4" /> Inspect</button>
                        <span className="text-[11px] font-medium text-ink-3">{releaseBlockReason(rfp)}</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {dataState === 'loading' && <p className="px-4 py-8 text-sm font-medium text-ink-3" role="status">Loading payment requests…</p>}
        {dataState !== 'loading' && rfpList.length === 0 && <p className="px-4 py-8 text-sm font-medium text-ink-3" role="status">No payment requests returned. Create a voucher only when its source documents are available.</p>}
      </div>

      {/* Fund Release Modal */}
      {releasingRfp && (
        <AccessibleModal
          isOpen={Boolean(releasingRfp)}
          onClose={() => setReleasingRfp(null)}
          title={`Fund release: ${releasingRfp.rfpNo}`}
          description="Confirm bank release details for an eligible payment request."
          size="md"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-5 p-6 text-ink text-xs sm:p-8 sm:text-sm">
            <div className="flex justify-between items-center border-b border-rule pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-ledger-deep text-paper rounded-sm">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase text-ink">Fund Releasing — {releasingRfp.rfpNo}</h3>
                  <p className="text-ink-3 font-medium">Select Admin Bank Account &amp; Reference No.</p>
                </div>
              </div>
              <button type="button" onClick={() => { setReleasingRfp(null); setReleaseValidationError(null); }} className="modal-close shrink-0" aria-label="Close fund release dialog">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRelease} className="space-y-3" noValidate>
              <div className="p-3 bg-paper-2 border border-rule rounded-sm space-y-1">
                <p><span className="font-bold">Payee:</span> {releasingRfp.payee}</p>
                <p><span className="font-bold">Amount:</span> ₱{Number(releasingRfp.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                <p><span className="font-bold">GL:</span> {releasingRfp.glAccount}</p>
              </div>

              <div>
                <label htmlFor="requestforpayment-field-1" className="font-bold text-ink-2 block mb-1">Admin Bank Fund Source *</label>
                <input id="requestforpayment-field-1"
                  type="text"
                  required
                  value={bankSource}
                  onChange={(e) => { setBankSource(e.target.value); setReleaseValidationError(null); }}
                  aria-describedby={releaseValidationError ? 'rfp-release-error' : undefined}
                  aria-invalid={releaseValidationError && !bankSource.trim() ? true : undefined}
                  placeholder="Enter configured bank account"
                  className="w-full bg-paper-2 border border-rule-strong font-bold rounded-sm px-3 py-2 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="requestforpayment-field-2" className="font-bold text-ink-2 block mb-1">Check / Online Reference Number *</label>
                <input id="requestforpayment-field-2"
                  type="text"
                  value={refNo}
                  onChange={(e) => { setRefNo(e.target.value); setReleaseValidationError(null); }}
                  aria-describedby={releaseValidationError ? 'rfp-release-error' : undefined}
                  aria-invalid={releaseValidationError && !refNo.trim() ? true : undefined}
                  className="w-full bg-paper-2 border border-rule-strong font-bold rounded-sm px-3 py-2 text-xs focus:outline-none"
                  required
                />
              </div>

              {releaseValidationError && <p id="rfp-release-error" role="alert" aria-live="assertive" aria-atomic="true" className="rounded-sm border border-oxblood-rule bg-oxblood-soft p-3 text-xs font-semibold text-oxblood-deep">{releaseValidationError}</p>}

              <div className="pt-2 flex justify-end gap-2 border-t border-rule">
                <button
                  type="button"
                  onClick={() => setReleasingRfp(null)}
                  className="px-3.5 py-2 bg-paper-3 hover:bg-rule font-bold rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-ledger-deep hover:bg-ledger text-paper font-semibold rounded-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{dataState === 'live' ? 'Confirm fund release' : 'Preview fund release'}</span>
                </button>
              </div>
            </form>
          </div>
        </AccessibleModal>
      )}

      {/* RFP Detail Inspector Modal Overlay */}
      {inspectingRfp && (
        <AccessibleModal
          isOpen={Boolean(inspectingRfp)}
          onClose={() => setInspectingRfp(null)}
          title={`RFP details: ${inspectingRfp.rfpNo}`}
          description="Inspect payment request status and release eligibility."
          size="lg"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-6 p-6 text-ink text-sm sm:p-8">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-rule pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-ledger-deep text-paper rounded-sm">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-ink">
                    RFP breakdown: {inspectingRfp.rfpNo}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-3 font-medium">Payee: {inspectingRfp.payee}</p>
                </div>
              </div>
              <button
                onClick={() => setInspectingRfp(null)}
                className="modal-close shrink-0" aria-label="Close RFP breakdown dialog"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* RFP Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-paper-2 border border-rule rounded-sm font-semibold text-sm">
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">GL Chart of Accounts</span>
                <span className="font-semibold text-ink text-base">{inspectingRfp.glAccount}</span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">Requested By</span>
                <span className="font-semibold text-ink text-base">{inspectingRfp.requestedBy}</span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">Total Voucher Amount</span>
                <span className="font-mono font-semibold text-ledger-deep text-lg">
                  ₱{Number(inspectingRfp.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">Disbursement Status</span>
                <span className="text-sm sm:text-base">
                  {inspectingRfp.status === 'DISBURSED_PAID' ? (
                    <span className="inline-flex items-center gap-2 font-semibold text-ledger-deep">
                      <StatusTick state="agreed" />
                      Disbursed &amp; paid
                    </span>
                  ) : canRelease(inspectingRfp) ? (
                    <span className="inline-flex items-center gap-2 font-semibold text-ledger-deep">
                      <StatusTick state="pending" />
                      Eligible for bank release
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 font-semibold text-oxblood-deep">
                      <StatusTick state="rejected" />
                      {releaseBlockReason(inspectingRfp)}
                    </span>
                  )}
                </span>
              </div>
              {inspectingRfp.releasedBank && (
                <div className="sm:col-span-2 flex justify-between items-center border-t border-rule pt-3 mt-1">
                  <span className="text-ink-3 font-bold text-xs uppercase tracking-wider">Released Bank / Ref:</span>
                  <span className="font-mono text-ledger-deep font-semibold text-base">
                    {inspectingRfp.releasedBank} ({inspectingRfp.releasedRefNo})
                  </span>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
              {canRelease(inspectingRfp) ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = inspectingRfp;
                    setInspectingRfp(null);
                    setReleasingRfp(target);
                  }}
                  className="px-5 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition flex items-center gap-2 cursor-pointer"
                >
                  <Landmark className="w-4 h-4" />
                  <span>{dataState === 'live' ? 'Release fund now' : 'Preview release'}</span>
                </button>
              ) : (
                <span className="text-xs sm:text-sm text-ink-2 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-5 h-5 text-ledger-deep" />
                  {releaseBlockReason(inspectingRfp)}
                </span>
              )}

              <button
                type="button"
                onClick={() => setInspectingRfp(null)}
                className="px-6 py-3 bg-rule hover:bg-rule-strong text-ink font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </AccessibleModal>
      )}
    </div>
  );
};
