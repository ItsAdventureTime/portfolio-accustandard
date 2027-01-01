'use client';

import React, { useState } from 'react';
import {
  FileText,
  ChevronDown,
  Printer,
  Calculator,
  UserCheck,
  Building2,
  PieChart,
  Eye,
  X,
  Clock,
  ShieldCheck,
  Zap,
  AlertTriangle,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import { WorkflowStepper } from '@/components/common/WorkflowStepper';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { StatusTick } from '@/components/common/StatusTick';
import type { NotificationInput } from '@/components/common/NotificationCenter';

interface QuotationGeneratorProps {
  rfqList: any[];
  quotationsList?: any[];
  onUpdateQuotationsList?: (newList: any[]) => void;
  onOpenPrintModal: (title: string, elementId: string, content: React.ReactNode) => void;
  onOpenExportModal: (title: string, filename: string, data: object[], elementId?: string) => void;
  onOpenCreateModal: () => void;
  onSubmitForApproval: (qrn: string) => void;
  onShowNotification: (notification: NotificationInput) => void;
  onAddAuditLog: (action: string) => void;
  onOpenClientRoiModal?: (rfq?: any) => void;
  onOpenRfqPreviewModal?: (rfq?: any) => void;
  onOpenClientAcceptanceModal?: (quote?: any) => void;
}

export const QuotationGenerator: React.FC<QuotationGeneratorProps> = ({
  rfqList,
  quotationsList = [],
  onUpdateQuotationsList,
  onOpenPrintModal,
  onOpenExportModal,
  onOpenCreateModal,
  onSubmitForApproval,
  onShowNotification,
  onAddAuditLog,
  onOpenClientRoiModal,
  onOpenRfqPreviewModal,
  onOpenClientAcceptanceModal,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'QUOTE' | 'RFQ'>('QUOTE');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedRfqModal, setSelectedRfqModal] = useState<any | null>(null);
  const [isRoiModalOpen, setIsRoiModalOpen] = useState(false);

  const safeIndex = Math.min(selectedIndex, Math.max(0, quotationsList.length - 1));
  const activeQuote = quotationsList.length > 0 ? quotationsList[safeIndex] || quotationsList[0] : null;

  // Active Quotation State (Dynamic with fallback)
  const qrn = activeQuote?.qrn || '';
  const quotationDate = activeQuote?.quotationDate || '';
  const clientName = activeQuote?.clientName || '';
  const clientFacility = activeQuote?.clientFacility || activeQuote?.facilityName || '';
  const clientAddress = activeQuote?.clientAddress || activeQuote?.address || '';

  // Dynamic Quote Items List
  const quoteItems: any[] = activeQuote?.items && activeQuote.items.length > 0 ? activeQuote.items : [];

  // Total Quotation Calculation
  const totalQuotationAmount = quoteItems.reduce((sum, item) => sum + (Number(item.unitPrice) || 0), 0);

  // ROI Calculator State
  const [roiCensus, setRoiCensus] = useState(180);
  const [roiLandedCost, setRoiLandedCost] = useState(18000);
  const [roiLisedFee, setRoiLisedFee] = useState(3800);
  const [roiProposedPrice, setRoiProposedPrice] = useState(Number(activeQuote?.unitPrice) || 0);

  const totalCost = roiLandedCost + roiLisedFee;
  const profit = roiProposedPrice - totalCost;
  const marginPct = roiProposedPrice > 0 ? (profit / roiProposedPrice) * 100 : 0;

  // Handle Remove Item from active quote table
  const handleRemoveItem = (itemId: string) => {
    if (!activeQuote || !onUpdateQuotationsList) return;
    const updatedItems = quoteItems.filter((it) => it.id !== itemId);
    const updatedTotal = updatedItems.reduce((sum, it) => sum + (Number(it.unitPrice) || 0), 0);

    const updatedList = quotationsList.map((q, idx) => {
      if ((q.id && q.id === activeQuote.id) || idx === safeIndex) {
        return {
          ...q,
          items: updatedItems,
          totalAmount: updatedTotal,
          totalPrice: updatedTotal,
        };
      }
      return q;
    });

    onUpdateQuotationsList(updatedList);
    onShowNotification({ severity: 'success', title: 'Quote item removed', message: `Removed an item from quotation ${qrn}. Updated total: ₱${updatedTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}.` });
    onAddAuditLog(`Removed item from Sales Quote ${qrn}`);
  };

  // Handle Applying ROI calculation directly to active quotation
  const handleApplyRoiToActiveQuote = () => {
    if (!activeQuote || !onUpdateQuotationsList) {
      onShowNotification({ severity: 'info', title: 'ROI preview unavailable', message: 'Select a quotation record first.' });
      setIsRoiModalOpen(false);
      return;
    }

    const updatedList = quotationsList.map((q, idx) => {
      if ((q.id && q.id === activeQuote.id) || idx === safeIndex) {
        const updatedUnitPrice = roiProposedPrice;
        const qty = q.quantity || 1;
        const updatedTotal = qty * updatedUnitPrice;
        const updatedItems = (q.items && q.items.length > 0)
          ? q.items.map((it: any) => ({ ...it, unitPrice: updatedUnitPrice }))
          : [];

        return {
          ...q,
          unitPrice: updatedUnitPrice,
          totalAmount: updatedTotal,
          totalPrice: updatedTotal,
          marginPct: marginPct,
          items: updatedItems,
        };
      }
      return q;
    });

    onUpdateQuotationsList(updatedList);
    onShowNotification({ severity: 'success', title: 'ROI preview updated', message: `Applied a ₱${roiProposedPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })} unit price and ${marginPct.toFixed(1)}% margin to quote ${qrn}.` });
    onAddAuditLog(`Applied ROI calculation (${marginPct.toFixed(1)}% margin) to Sales Quote ${qrn}`);
    setIsRoiModalOpen(false);
  };

  const quotationDocumentContent = (
    <div
      id="printableQuotationDoc"
      className="print-page bg-paper p-6 sm:p-8 rounded-sm border border-rule-strong max-w-4xl mx-auto space-y-6 text-ink"
      style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact', backgroundColor: '#ffffff', color: '#151a2d' }}
    >
      {/* Header Block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b-2 border-board">
        <div className="flex items-center gap-3">
          <AccustandardLogo size="md" />
        </div>

        <div className="text-left sm:text-right text-xs text-ink-2 font-medium leading-snug space-y-0.5">
          <p>AccuStandard Medical &amp; Diagnostic Supply Corp.</p>
          <p>Suite 204, Medical Distribution Park, Philippines</p>
          <p>VAT Reg. TIN: 000-555-014-000</p>
          <p>Tel: (+63) 2 8555-0140</p>
          <p>demo-ops@accustandard.delegateops.business</p>
        </div>
      </div>

      {/* Letterhead double rule */}
      <div className="h-2 w-full border-t-[3px] border-t-brand-blue border-b-[3px] border-b-brand-red" />

      {/* Quotation Ref & Date */}
      <div className="text-right text-xs font-bold text-ink space-y-0.5">
        <p><span className="uppercase">QUOTATION:</span> <span className="font-mono">{qrn}</span></p>
        <p>{quotationDate}</p>
      </div>

      {/* Recipient Details Block */}
      <div className="space-y-0.5 text-xs text-ink">
        <p className="font-bold text-sm">{clientName}</p>
        <p className="font-bold">{clientFacility}</p>
        <p className="text-ink-2">{clientAddress}</p>
      </div>

      {/* Salutation Block */}
      <div className="text-xs space-y-1.5 text-ink">
        <p className="italic font-semibold">Hello,</p>
        <p className="font-medium">We are pleased to submit the following supply and delivery proposal:</p>
      </div>

      {/* Product Description Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse border border-brand-navy" style={{ border: '1px solid #1b2a6b' }}>
          <thead>
            <tr style={{ backgroundColor: '#1b2a6b', color: '#ffffff', fontWeight: 'bold' }} className="uppercase tracking-wider">
              <th className="p-3 border border-brand-navy" style={{ border: '1px solid #1b2a6b', color: '#ffffff' }}>PRODUCT DESCRIPTION</th>
              <th className="p-3 border border-brand-navy text-center" style={{ border: '1px solid #1b2a6b', color: '#ffffff' }}>PACKAGING</th>
              <th className="p-3 border border-brand-navy text-right" style={{ border: '1px solid #1b2a6b', color: '#ffffff' }}>UNIT PRICE (PHP)</th>
              <th className="p-3 border border-brand-navy text-center no-print" style={{ border: '1px solid #1b2a6b', color: '#ffffff', width: '48px' }}>ACTION</th>
            </tr>
          </thead>
          <tbody className="font-medium text-ink">
            {quoteItems.map((item, idx) => (
              <tr key={item.id || idx} className="hover:bg-paper-2 transition">
                <td className="p-3 border border-line" style={{ border: '1px solid #d9deee' }}>{item.description}</td>
                <td className="p-3 border border-line text-center" style={{ border: '1px solid #d9deee' }}>{item.packaging}</td>
                <td className="p-3 border border-line text-right font-mono" style={{ border: '1px solid #d9deee' }}>
                  ₱{Number(item.unitPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="p-3 border border-line text-center no-print" style={{ border: '1px solid #d9deee' }}>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1 rounded-sm text-oxblood-deep hover:bg-oxblood-soft transition cursor-pointer"
                    title="Remove item from quotation document"
                  >
                    <Trash2 className="w-4 h-4 mx-auto" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-paper-3 font-semibold text-xs">
              <td colSpan={2} className="p-3 border border-line text-right uppercase" style={{ border: '1px solid #d9deee' }}>Total Proposal Value:</td>
              <td className="p-3 border border-line text-right font-mono text-brand-blue font-semibold text-sm" style={{ border: '1px solid #d9deee' }}>
                ₱{totalQuotationAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </td>
              <td className="p-3 border border-line no-print" style={{ border: '1px solid #d9deee' }} />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Terms and Conditions Block */}
      <div className="space-y-2 text-xs text-ink pt-2">
        <p className="font-semibold uppercase">TERMS AND CONDITIONS:</p>
        <div className="space-y-1 font-semibold text-ink leading-relaxed">
          <p><span className="font-bold uppercase">DELIVERY:</span> 30-60 days from date of receipt of Purchase Order.</p>
          <p><span className="font-bold uppercase">PAYMENT:</span> Thirty (30) days upon invoice date</p>
          <p><span className="font-bold uppercase">PROPOSAL VALIDITY:</span> This quotation is valid for thirty (30) days, thereafter subject to reconfirmation.</p>
        </div>
        <p className="pt-2 font-medium">Thank you for considering our quotation. We look forward to the opportunity to serve you.</p>
      </div>

      {/* Sign-off Block */}
      <div className="pt-6 space-y-4 text-xs text-ink">
        <p className="font-medium">Respectfully,</p>

        <div className="pt-4 space-y-0.5">
          <p className="font-semibold text-sm border-b border-rule-strong w-fit pb-0.5">Lauren Mitchell, MLS</p>
          <p className="text-ink-2 font-semibold">Product Marketing Manager</p>
        </div>
      </div>

      {/* Bottom letterhead double rule */}
      <div className="pt-8 space-y-3">
        <div className="h-2 w-full border-t-[3px] border-t-brand-blue border-b-[3px] border-b-brand-red" />
        <p className="text-[10px] text-center text-ink-3 font-mono">
          AccuStandard Medical &amp; Diagnostic Supply Corp. &bull; Official Quotation Document &bull; demo-ops@accustandard.delegateops.business
        </p>
      </div>
    </div>
  );

  return (
    <div className="feature-module space-y-6 text-ink">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink flex items-center gap-2">
            <FileText className="w-6 h-6 text-oxblood-deep" />
            Quotations &amp; RFQ
          </h2>
          <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
            RFQ Creation &bull; Marketing ROI Calculator &bull; 3-Day FEFO Stock Reservation &bull; A4 PDF Printing
          </p>
        </div>

        {/* Action Header Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="action-primary text-xs sm:text-sm"
          >
            <FileText className="w-4 h-4 text-oxblood" />
            <span>Create Sales Quote</span>
          </button>

          <button
            type="button"
            onClick={() => onSubmitForApproval(qrn)}
            disabled={!activeQuote}
            className="action-supporting text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Submit for Approval</span>
          </button>

          <details className="action-disclosure relative">
            <summary>
              <span>More actions</span>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </summary>
            <div className="absolute right-0 top-[calc(100%+0.5rem)] z-20 flex min-w-[17rem] flex-col gap-1 rounded-sm border border-rule bg-paper p-2">
          {onOpenClientRoiModal && selectedRfqModal && (
            <button
              type="button"
               onClick={() => onOpenClientRoiModal(selectedRfqModal)}
              className="action-quiet w-full justify-start text-left text-xs sm:text-sm"
            >
              <Calculator className="w-4 h-4 text-ledger-deep" />
              <span>Client-Format ROI Calculator</span>
            </button>
          )}

          {onOpenRfqPreviewModal && selectedRfqModal && (
            <button
              type="button"
               onClick={() => onOpenRfqPreviewModal(selectedRfqModal)}
              className="action-quiet w-full justify-start text-left text-xs sm:text-sm"
            >
              <Eye className="w-4 h-4 text-ledger-deep" />
              <span>RFQ preview</span>
            </button>
          )}

          {onOpenClientAcceptanceModal && activeQuote && (
            <button
              type="button"
               onClick={() => onOpenClientAcceptanceModal(activeQuote)}
              className="action-quiet w-full justify-start text-left text-xs sm:text-sm"
            >
              <ShieldCheck className="w-4 h-4 text-ledger-deep" />
              <span>Record client acceptance</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => activeQuote && onOpenPrintModal(`Official Sales Quotation - ${qrn}`, 'printableQuotationDoc', quotationDocumentContent)}
            disabled={!activeQuote}
            className="action-quiet w-full justify-start text-left text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            <span>Print Quote</span>
          </button>
            </div>
          </details>
        </div>
      </div>

      <WorkflowStepper currentStep={activeSubTab === 'RFQ' ? 'RFQ' : 'Quote'} compact />

      {/* Sub-Tab Navigation Bar & ROI Popup Trigger */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="bg-rule/70 p-1.5 rounded-sm flex gap-1.5 w-fit border border-rule-strong/80">
          <button
            role="tab"
            onClick={() => setActiveSubTab('QUOTE')}
            aria-selected={activeSubTab === 'QUOTE'}
            className="action-segment flex items-center gap-2 text-xs sm:text-sm"
          >
            <FileText className="w-4 h-4" />
            <span>Official Sales Quotation Document</span>
          </button>

          <button
            role="tab"
            onClick={() => setActiveSubTab('RFQ')}
            aria-selected={activeSubTab === 'RFQ'}
            className="action-segment flex items-center gap-2 text-xs sm:text-sm"
          >
            <UserCheck className="w-4 h-4 text-oxblood" />
            <span>RFQ / Demand Requests ({rfqList.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!activeQuote) return;
            setRoiProposedPrice(Number(activeQuote.unitPrice) || 0);
            setIsRoiModalOpen(true);
          }}
          disabled={!activeQuote}
          className="action-quiet text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
          title="Click to launch interactive Marketing Manager ROI & Contract Margin Calculator Popup"
        >
           <Calculator className="w-4 h-4 text-ledger-deep" />
           <span>{activeQuote ? 'Launch Marketing ROI Calculator' : 'Select a quote for ROI'}</span>
        </button>
      </div>

      {/* Sub-Tab 1: Official Sales Quotation Document */}
      {activeSubTab === 'QUOTE' && (
        <div className="space-y-4">
          {quotationsList.length > 0 && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-paper-2 border border-rule rounded-sm p-4 gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                 <span className="font-semibold text-xs text-ink">Select quotation document:</span>
                <select
                  value={safeIndex}
                  onChange={(e) => setSelectedIndex(Number(e.target.value))}
                   className="bg-paper border border-rule-strong font-medium text-xs sm:text-sm rounded-sm px-4 py-2 text-ledger-deep focus:outline-none focus:border-ledger-deep cursor-pointer"
                >
                  {quotationsList.map((q, idx) => (
                    <option key={q.id || idx} value={idx}>
                      {q.qrn} — {q.clientFacility || q.facilityName || q.clientName || 'Quotation'} (₱{Number(q.totalPrice || q.totalAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>
               <span className="text-xs text-ink-3 font-medium">{quotationsList.length} active system quote(s)</span>
            </div>
          )}

          <div className="bg-paper-3/90 p-2.5 sm:p-6 rounded-sm border border-rule-strong space-y-3">
             <div className="flex items-center justify-between text-xs font-medium text-ink-3 px-1">
               <span className="font-semibold text-[11px] text-ink-2">Official sales quotation document preview</span>
               <span className="block sm:hidden text-ledger-deep font-medium text-[10px] bg-ledger-soft border border-ledger-rule px-2 py-0.5 rounded-full">
                &larr; Pinch to zoom / Swipe document &rarr;
              </span>
            </div>
             {activeQuote ? (
               <div className="overflow-x-auto rounded-sm border border-rule-strong bg-paper p-2 sm:p-4 flex justify-start sm:justify-center">
                 {quotationDocumentContent}
               </div>
             ) : (
               <div className="rounded-sm border border-rule bg-paper px-4 py-10 text-sm font-medium text-ink-3" role="status">
                 No quotation records returned. Create a quote only after its RFQ and source data are available.
               </div>
             )}
          </div>
        </div>
      )}

      {activeSubTab === 'RFQ' && (
        <div className="space-y-5">
           <div className="p-4 sm:p-5 bg-ledger-soft border border-ledger-rule/90 rounded-sm text-xs sm:text-sm text-ledger-deep font-medium space-y-2">
             <p className="font-semibold flex items-center gap-2 text-sm sm:text-base text-ledger-deep">
              <UserCheck className="w-5 h-5 text-ledger-deep shrink-0" />
              Sales demand qualification workflow (Blueprint section 1)
            </p>
            <p className="font-normal leading-relaxed text-ledger-deep">
              Sales Agents create RFQs by specifying client sample census, LIS connectivity requirements, and expected contract terms.
              Sales Officers cannot set pricing or approve their own quotes.
            </p>
          </div>

          <div className="wayfinding-card overflow-hidden">
             <div className="block sm:hidden text-[11px] text-ink-3 font-medium text-center py-1.5 bg-paper-3/90 border-b border-rule">
              &larr; Swipe table horizontally for details &rarr;
            </div>
            <div className="table-responsive-wrapper">
               <table className="wayfinding-grid w-full text-left text-sm border-collapse">
                 <caption className="sr-only">Sales request for quotation records</caption>
                 <thead className="bg-paper-3 text-ink-2 font-medium border-b border-rule text-xs">
                   <tr>
                     <th scope="col" className="tick-gutter-cell"><span className="sr-only">Status mark</span></th>
                     <th scope="col" className="p-4">RFQ Ref #</th>
                     <th scope="col" className="p-4">Customer facility</th>
                     <th scope="col" className="p-4">Date</th>
                     <th scope="col" className="p-4 text-center">Status</th>
                     <th scope="col" className="p-4 text-right">Estimated total</th>
                     <th scope="col" className="p-4 text-center">Primary action</th>
                  </tr>
                </thead>
                 <tbody className="divide-y divide-rule font-medium text-ink">
                  {rfqList.map((rfq) => (
                    <tr
                      key={rfq.id}
                      className="transition group"
                    >
                      <td className="tick-gutter-cell"><StatusTick state={rfq.marketingRoiStatus === 'ROI_COMPLETED' ? 'agreed' : 'pending'} /></td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => setSelectedRfqModal(rfq)}
                           className="font-medium font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs sm:text-sm flex items-center gap-1.5 transition-all group cursor-pointer"
                          title="Click to inspect Sales RFQ document details & COSO approval status"
                        >
                          <FileText className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                          <span>{rfq.rfqNo}</span>
                          <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5 opacity-80 group-hover:opacity-100" />
                        </button>
                      </td>
                      <td className="p-4 font-medium text-ink text-sm sm:text-base">{rfq.customerName}</td>
                      <td className="p-4 text-xs font-semibold text-ink-2">{rfq.createdAt || rfq.requestedAt || '—'}</td>
                      <td className="p-4 text-center">
                        {rfq.marketingRoiStatus === 'ROI_COMPLETED' ? (
                          <span className="inline-flex rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1.5 text-xs font-medium text-ledger-deep">Ready for quote</span>
                        ) : (
                          <span className="inline-flex rounded-sm border border-rule-strong bg-paper-3 px-3 py-1.5 text-xs font-medium text-ink-2">Pending review</span>
                        )}
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-ink">{rfq.proposedSellingPrice ? `₱${Number(rfq.proposedSellingPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}</td>
                      <td className="p-4 text-center"><button type="button" onClick={() => setSelectedRfqModal(rfq)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-2 text-xs font-medium text-ledger-deep transition hover:bg-ledger hover:text-paper"><Eye className="h-4 w-4" /> Inspect</button></td>
                    </tr>
                  ))}
                </tbody>
               </table>
               {rfqList.length === 0 && <p className="px-4 py-8 text-sm font-medium text-ink-3" role="status">No RFQ records returned.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Marketing Manager ROI & Margin Financial Engine Popup Modal */}
      {isRoiModalOpen && (
        <AccessibleModal
          isOpen={isRoiModalOpen}
          onClose={() => setIsRoiModalOpen(false)}
          title="Marketing ROI and margin calculator"
          description="Review quotation-specific cost, price, and margin calculations."
          size="xl"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-6 p-6 sm:p-8">
            {/* Header Block */}
            <div className="flex justify-between items-start border-b border-rule pb-5">
              <div className="flex items-center gap-3.5">
                <div className="p-3.5 bg-ledger-deep text-paper rounded-sm">
                  <Calculator className="w-6 h-6 text-ledger" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-ink uppercase tracking-wider">
                    Marketing Manager ROI &amp; Margin Financial Engine
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
                    Landed cost, proposed selling price, LIS overhead, contract margin, and 30-day projected revenue
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-4 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border ${
                  marginPct >= 30
                    ? 'bg-ledger-soft text-ledger-deep border-ledger-rule'
                    : marginPct >= 20
                    ? 'bg-oxblood-soft text-oxblood-deep border-oxblood-rule'
                    : 'bg-oxblood-soft text-oxblood-deep border-oxblood-rule'
                }`}>
                  {marginPct >= 30 ? (
                    <ShieldCheck className="w-4 h-4 text-ledger-deep" />
                  ) : marginPct >= 20 ? (
                    <AlertTriangle className="w-4 h-4 text-oxblood-deep" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-oxblood-deep" />
                  )}
                  {marginPct >= 30 ? 'Target Margin Qualified' : marginPct >= 20 ? 'Standard Review Margin' : 'Low Margin Alert'}
                </span>

                <button
                  type="button"
                  onClick={() => setIsRoiModalOpen(false)}
                  className="modal-control p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-full cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Quick Census Scenario Presets */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-paper-2 p-4 rounded-sm border border-rule/90 text-xs font-semibold">
              <span className="font-semibold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-oxblood-deep" />
                Quick Client Facility Census Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRoiCensus(80)}
                  className={`modal-control px-3 py-1.5 rounded-sm font-semibold cursor-pointer ${
                    roiCensus === 80
                      ? 'bg-ledger-deep text-paper'
                      : 'bg-paper border border-rule-strong text-ink-2 hover:bg-rule'
                  }`}
                >
                  Small Clinic (80/day)
                </button>
                <button
                  type="button"
                  onClick={() => setRoiCensus(180)}
                  className={`modal-control px-3 py-1.5 rounded-sm font-semibold cursor-pointer ${
                    roiCensus === 180
                      ? 'bg-ledger-deep text-paper'
                      : 'bg-paper border border-rule-strong text-ink-2 hover:bg-rule'
                  }`}
                >
                  Regional Hospital (180/day)
                </button>
                <button
                  type="button"
                  onClick={() => setRoiCensus(350)}
                  className={`modal-control px-3 py-1.5 rounded-sm font-semibold cursor-pointer ${
                    roiCensus === 350
                      ? 'bg-ledger-deep text-paper'
                      : 'bg-paper border border-rule-strong text-ink-2 hover:bg-rule'
                  }`}
                >
                  Medical Center (350/day)
                </button>
                <button
                  type="button"
                  onClick={() => setRoiCensus(500)}
                  className={`modal-control px-3 py-1.5 rounded-sm font-semibold cursor-pointer ${
                    roiCensus === 500
                      ? 'bg-ledger-deep text-paper'
                      : 'bg-paper border border-rule-strong text-ink-2 hover:bg-rule'
                  }`}
                >
                  High Volume Lab (500/day)
                </button>
              </div>
            </div>

            {/* Calculator Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Inputs Column */}
              <div className="lg:col-span-5 bg-paper-2/90 p-5 rounded-sm border border-rule-strong/80 space-y-4">
                <h4 className="font-semibold text-ink text-xs sm:text-sm uppercase tracking-wider border-b border-rule pb-2 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-ledger-deep" />
                  Client &amp; Unit Cost Parameters
                </h4>

                <div className="space-y-3.5 text-sm font-semibold">
                  <div>
                    <label htmlFor="quotationgenerator-field-1" className="block text-xs font-semibold text-ink-2 mb-1 uppercase tracking-wider">
                      Expected Daily Sample Census
                    </label>
                    <div className="relative">
                      <input id="quotationgenerator-field-1"
                        type="number"
                        value={roiCensus}
                        onChange={(e) => setRoiCensus(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-paper border border-rule-strong rounded-sm px-4 py-2.5 font-mono font-semibold text-base text-ink focus:outline-none focus:border-ledger"
                        min="1"
                      />
                      <span className="absolute right-4 top-2.5 text-xs text-ink-3 font-bold">samples / day</span>
                    </div>
                    <p className="text-xs text-ink-3 font-semibold mt-1">
                      Est. Monthly Volume: <span className="font-mono font-bold text-ink">{(roiCensus * 30).toLocaleString()} samples / mo</span>
                    </p>
                  </div>

                  <div>
                    <label htmlFor="quotationgenerator-field-2" className="block text-xs font-semibold text-ink-2 mb-1 uppercase tracking-wider">
                      Batch Landed Cost (₱)
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-2.5 text-sm font-semibold text-ink-3">₱</span>
                      <input id="quotationgenerator-field-2"
                        type="number"
                        value={roiLandedCost}
                        onChange={(e) => setRoiLandedCost(Math.max(0, Number(e.target.value)))}
                        className="w-full bg-paper border border-rule-strong rounded-sm pl-9 pr-4 py-2.5 font-mono font-semibold text-base text-ink focus:outline-none focus:border-ledger"
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="quotationgenerator-field-3" className="block text-xs font-semibold text-ink-2 mb-1 uppercase tracking-wider">
                      LIS &amp; Account Overhead (₱)
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-2.5 text-sm font-semibold text-ink-3">₱</span>
                      <input id="quotationgenerator-field-3"
                        type="number"
                        value={roiLisedFee}
                        onChange={(e) => setRoiLisedFee(Math.max(0, Number(e.target.value)))}
                        className="w-full bg-paper border border-rule-strong rounded-sm pl-9 pr-4 py-2.5 font-mono font-semibold text-base text-ink focus:outline-none focus:border-ledger"
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="quotationgenerator-field-4" className="block text-xs font-semibold text-ledger-deep mb-1 uppercase tracking-wider">
                      Proposed Selling Price (₱)
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-2.5 text-sm font-semibold text-ledger-deep">₱</span>
                      <input id="quotationgenerator-field-4"
                        type="number"
                        value={roiProposedPrice}
                        onChange={(e) => setRoiProposedPrice(Math.max(0, Number(e.target.value)))}
                        className="w-full bg-paper border border-ledger-rule rounded-sm pl-9 pr-4 py-2.5 font-mono font-semibold text-lg text-ledger-deep focus:outline-none focus:border-ledger"
                        min="0"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Financial Results Dashboard */}
              <div className="lg:col-span-7 bg-paper p-5 rounded-sm border border-rule-strong/80 space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <h4 className="font-semibold text-ink text-xs sm:text-sm uppercase tracking-wider border-b border-rule pb-2 flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-ledger-deep" />
                    Calculated Profitability &amp; Financial Summary
                  </h4>

                  {/* 4 Metric Cards Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-paper-2 rounded-sm border border-rule/90 space-y-0.5">
                      <span className="text-[11px] text-ink-3 font-semibold uppercase tracking-wider block">Total Unit Cost</span>
                      <p className="font-mono font-semibold text-sm sm:text-base text-ink">
                        ₱{totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="p-3.5 bg-ledger-soft/80 rounded-sm border border-ledger-rule/90 space-y-0.5">
                      <span className="text-[11px] text-ledger-deep font-semibold uppercase tracking-wider block">Unit Net Profit</span>
                      <p className="font-mono font-semibold text-sm sm:text-base text-ledger-deep">
                        ₱{profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="p-3.5 bg-ledger-soft/80 rounded-sm border border-ledger-rule/90 space-y-0.5">
                      <span className="text-[11px] text-ledger-deep font-semibold uppercase tracking-wider block">30-Day Revenue</span>
                      <p className="font-mono font-semibold text-sm sm:text-base text-ledger-deep">
                        ₱{(roiProposedPrice * roiCensus * 30).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="p-3.5 bg-ledger-soft/80 rounded-sm border border-ledger-rule/90 space-y-0.5">
                      <span className="text-[11px] text-ledger-deep font-semibold uppercase tracking-wider block">30-Day Net Profit</span>
                      <p className="font-mono font-semibold text-sm sm:text-base text-ledger-deep">
                        ₱{(profit * roiCensus * 30).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  {/* Contract margin gauge */}
                  <div className={`p-4 rounded-sm border text-paper space-y-2.5 ${
                    marginPct >= 30
                      ? 'bg-ink border-ledger'
                      : marginPct >= 20
                      ? 'bg-ink border-oxblood'
                      : 'bg-ink border-oxblood'
                  }`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-board-muted">Expected Contract Margin</span>
                      <span className="text-[11px] font-mono font-semibold text-paper/75">Target: &ge; 30.0%</span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className={`text-3xl font-semibold font-mono ${
                        marginPct >= 30 ? 'text-ledger-rule' : marginPct >= 20 ? 'text-oxblood-rule' : 'text-oxblood-rule'
                      }`}>
                        {marginPct.toFixed(1)}%
                      </span>
                      <span className="text-xs font-semibold text-board-muted">
                        ₱{profit.toLocaleString('en-US', { minimumFractionDigits: 2 })} / unit
                      </span>
                    </div>

                    {/* Progress bar meter */}
                    <div className="w-full bg-board-soft rounded-full h-2.5 overflow-hidden p-0.5 border border-board-muted/40">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          marginPct >= 30 ? 'bg-ledger-rule' : marginPct >= 20 ? 'bg-oxblood-rule' : 'bg-oxblood-rule'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, marginPct))}%` }}
                      />
                    </div>

                    {/* Policy guidance text */}
                    <p className="text-xs text-board-muted font-medium pt-0.5">
                      {marginPct >= 30 ? (
                        <span className="text-ledger-rule font-semibold flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          Ready for Marketing review, then GM approval
                        </span>
                      ) : marginPct >= 20 ? (
                        <span className="text-oxblood-rule font-semibold flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          Standard Review Margin — Requires Marketing review and GM sign-off
                        </span>
                      ) : (
                        <span className="text-oxblood-rule font-semibold flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 shrink-0" />
                          Low Margin Alert — Requires Marketing review before GM sign-off
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Footer */}
            <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
              <button
                type="button"
                onClick={handleApplyRoiToActiveQuote}
                className="modal-control px-6 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm flex items-center gap-2 cursor-pointer border border-ledger-deep"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Apply Calculation to Active Quote</span>
              </button>

              <button
                type="button"
                onClick={() => setIsRoiModalOpen(false)}
                className="modal-control px-6 py-3 bg-rule hover:bg-rule-strong text-ink font-semibold text-xs sm:text-sm rounded-sm cursor-pointer"
              >
                Close Calculator
              </button>
            </div>
          </div>
        </AccessibleModal>
      )}

      {/* Sales RFQ Document Inspector Modal */}
      {selectedRfqModal && (
        <AccessibleModal
          isOpen={Boolean(selectedRfqModal)}
          onClose={() => setSelectedRfqModal(null)}
          title={`Sales RFQ document inspector: ${selectedRfqModal.rfqNo}`}
          description="Review the selected request for quotation and approval chain."
          size="lg"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-6 p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-rule pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-ledger-deep text-paper rounded-sm">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-ink uppercase tracking-wider">
                    Sales RFQ Document Inspector — {selectedRfqModal.rfqNo}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
                    {selectedRfqModal.customerName} &bull; Created by {selectedRfqModal.requestedBy}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRfqModal(null)}
                className="modal-control p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-full cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <WorkflowStepper currentStep="RFQ" compact />

            {/* Document Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-paper-2 p-5 rounded-sm border border-rule/90 text-sm font-semibold">
              <div>
                <span className="text-xs text-ink-3 font-semibold uppercase tracking-wider block mb-1">Customer Facility</span>
                <p className="font-semibold text-ink">{selectedRfqModal.customerName}</p>
              </div>
              <div>
                <span className="text-xs text-ink-3 font-semibold uppercase tracking-wider block mb-1">Daily Sample Census</span>
                <p className="font-mono font-semibold text-ledger-deep">{selectedRfqModal.censusPerDay} samples / day</p>
              </div>
              <div>
                <span className="text-xs text-ink-3 font-semibold uppercase tracking-wider block mb-1">Expected Contract Term</span>
                <p className="font-mono font-semibold text-ink">{selectedRfqModal.expectedContractMonths} Months</p>
              </div>
            </div>

            {/* COSO Approval Audit Chain */}
            <div className="space-y-3">
              <h4 className="font-semibold text-ink text-xs uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-ledger-deep" />
                Internal Control Segregation Audit Timeline (COSO)
              </h4>
              <div className="cos-grid">
                <div className="cos-stage" data-state="agreed">
                  <StatusTick state="agreed" />
                  <p className="font-semibold text-sm">Maker</p>
                  <p className="font-mono text-xs font-medium text-ink-2">{selectedRfqModal.requestedBy}</p>
                </div>
                <div className="cos-stage" data-state={selectedRfqModal.marketingRoiStatus === 'ROI_COMPLETED' ? 'agreed' : 'pending'}>
                  <StatusTick state={selectedRfqModal.marketingRoiStatus === 'ROI_COMPLETED' ? 'agreed' : 'pending'} />
                  <p className="font-semibold text-sm">Marketing Reviewer</p>
                  <p className="font-mono text-xs font-medium text-ink-2">{selectedRfqModal.marketingRoiStatus === 'ROI_COMPLETED' ? 'ROI Calculated' : 'Pending Review'}</p>
                </div>
                <div className="cos-stage" data-state="pending">
                  <StatusTick state="pending" />
                  <p className="font-semibold text-sm">General Manager</p>
                  <p className="font-mono text-xs font-medium text-ink-2">Pending Approval</p>
                </div>
                <div className="cos-stage" data-state="pending">
                  <StatusTick state="pending" />
                  <p className="font-semibold text-sm">Client Acceptance</p>
                  <p className="font-mono text-xs font-medium text-ink-2">Pending Client Acceptance</p>
                </div>
              </div>
            </div>

            {/* Quick Action Footer */}
            <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedRfqModal(null);
                  setIsRoiModalOpen(true);
                }}
                className="modal-control px-6 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm flex items-center gap-2 cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                <span>Calculate Marketing ROI</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRfqModal(null)}
                className="modal-control px-6 py-3 bg-rule hover:bg-rule-strong text-ink font-semibold text-xs sm:text-sm rounded-sm cursor-pointer"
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
