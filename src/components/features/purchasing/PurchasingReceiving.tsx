'use client';

import React, { useState } from 'react';
import {
  Building2,
  Plus,
  ShieldAlert,
  CheckCircle2,
  Clock,
  PackageCheck,
  Package,
  FileText,
  Eye,
  X,
  FileCheck,
  ChevronDown,
} from 'lucide-react';
import { WorkflowStepper } from '@/components/common/WorkflowStepper';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { StatusTick } from '@/components/common/StatusTick';

interface PurchasingReceivingProps {
  poList: any[];
  onOpenAddPO: () => void;
  onOpenReceivingModal: () => void;
  onOpenVendorInvoiceModal?: (po?: any) => void;
  onOpenThreeWayMatchModal?: (po?: any) => void;
}

export const PurchasingReceiving: React.FC<PurchasingReceivingProps> = ({
  poList,
  onOpenAddPO,
  onOpenReceivingModal,
  onOpenVendorInvoiceModal,
  onOpenThreeWayMatchModal,
}) => {
  const [activeTab, setActiveTab] = useState<'PO' | 'RR'>('PO');
  const [selectedPoModal, setSelectedPoModal] = useState<any | null>(null);
  const receivingReportCount = poList.filter((po) => Number(po.rrQtyReceived || 0) > 0).length;

  return (
    <div className="feature-module space-y-6 text-ink">
      {/* Module Title & Actions Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink flex items-center gap-2">
            <Building2 className="w-6 h-6 text-ledger-deep" />
            Purchasing &amp; receiving
          </h2>
          <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
            Strict Over-Receiving Prevention &bull; Warehouse Receiving Report (RR) Entry Access
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            type="button"
            onClick={onOpenAddPO}
            className="action-primary flex-1 sm:flex-initial text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create purchase order</span>
          </button>

          <details className="action-disclosure relative">
            <summary>
              <span>More actions</span>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </summary>
            <div className="absolute right-0 top-[calc(100%+0.5rem)] z-20 flex min-w-[16rem] flex-col gap-1 rounded-sm border border-rule bg-paper p-2">
              <button
                type="button"
                onClick={onOpenReceivingModal}
                className="action-quiet w-full justify-start text-left text-xs sm:text-sm"
              >
                <PackageCheck className="w-4 h-4 text-ledger-deep" />
                <span>Enter receiving report</span>
              </button>
              {onOpenVendorInvoiceModal && (
                <button
                  type="button"
                  onClick={() => onOpenVendorInvoiceModal(selectedPoModal || undefined)}
                  disabled={!selectedPoModal}
                  className="action-quiet w-full justify-start text-left text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FileText className="w-4 h-4 text-ledger-deep" />
                  <span>Record vendor invoice</span>
                </button>
              )}
              {onOpenThreeWayMatchModal && (
                <button
                  type="button"
                  onClick={() => onOpenThreeWayMatchModal(selectedPoModal || undefined)}
                  disabled={!selectedPoModal}
                  className="action-quiet w-full justify-start text-left text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FileCheck className="w-4 h-4 text-ledger-deep" />
                  <span>Run 3-way match</span>
                </button>
              )}
            </div>
          </details>
        </div>
      </div>

      {/* 3-Way Match Fraud Control Banner */}
      <div className="p-4 bg-oxblood-soft border border-oxblood-rule rounded-sm flex items-center gap-3 text-xs sm:text-sm text-oxblood-deep font-semibold">
        <ShieldAlert className="w-6 h-6 text-oxblood-deep shrink-0" />
        <div>
          <span className="font-semibold text-oxblood-deep block text-sm">3-Way Match Control Active</span>
          <span>Receiving is hard-blocked beyond approved PO quantities (PO Quantity = Goods Receipt = Vendor Invoice). Over-receiving requires formal PO revision.</span>
        </div>
      </div>

      <div className="inline-flex w-full flex-col gap-1 rounded-sm border border-rule bg-paper-3 p-1.5 sm:w-auto sm:flex-row" aria-label="Purchasing and receiving views">
        <button
          type="button"
          onClick={() => setActiveTab('PO')}
          aria-pressed={activeTab === 'PO'}
          className={`min-h-[44px] rounded-sm px-4 py-2.5 text-left text-sm font-semibold transition sm:text-center ${activeTab === 'PO' ? 'bg-ledger-deep text-paper' : 'text-ink-2 hover:bg-paper'}`}
        >
          Purchase orders ({poList.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('RR')}
          aria-pressed={activeTab === 'RR'}
          className={`min-h-[44px] rounded-sm px-4 py-2.5 text-left text-sm font-semibold transition sm:text-center ${activeTab === 'RR' ? 'bg-ledger-deep text-paper' : 'text-ink-2 hover:bg-paper'}`}
        >
          Receiving reports ({receivingReportCount})
        </button>
      </div>

      {/* Live PO & Receiving Table */}
      <div className="wayfinding-card overflow-hidden">
        <div className="block sm:hidden text-[11px] text-ink-3 font-semibold text-center py-1.5 bg-paper-3/90 border-b border-rule uppercase tracking-wider">
          &larr; Swipe table horizontally for details &rarr;
        </div>
        <div className="table-responsive-wrapper">
          <table className="wayfinding-grid w-full text-left text-sm border-collapse">
            <caption className="sr-only">Purchase orders and receiving reports</caption>
            <thead className="bg-paper-2 text-ink-2 font-medium border-b border-rule text-xs">
              <tr>
                <th scope="col" className="tick-gutter-cell"><span className="sr-only">Receipt status mark</span></th>
                <th scope="col" className="p-4">{activeTab === 'PO' ? 'PO number' : 'RR / PO reference'}</th>
                <th scope="col" className="p-4">{activeTab === 'PO' ? 'Vendor name' : 'Item / supplier'}</th>
                <th scope="col" className="p-4">{activeTab === 'PO' ? 'Date' : 'Approved quantity'}</th>
                <th scope="col" className="p-4 text-center">Status</th>
                <th scope="col" className="p-4 text-right">{activeTab === 'PO' ? 'Total amount' : 'Received / remaining'}</th>
                <th scope="col" className="p-4 text-center">Primary action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule font-medium text-ink">
              {poList.map((po) => (
                <tr
                  key={po.id}
                  className="transition group"
                >
                  <td className="tick-gutter-cell"><StatusTick state={po.rrQtyReceived >= po.poQty ? 'agreed' : 'pending'} /></td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => setSelectedPoModal(po)}
                      className="font-semibold font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs sm:text-sm flex items-center gap-1.5 transition-all group cursor-pointer"
                      title="Click to inspect 3-way match purchase order details"
                    >
                      <FileText className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                      <span>{po.poNumber}</span>
                      <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5 opacity-80 group-hover:opacity-100" />
                    </button>
                  </td>
                  <td className="p-4 font-bold text-ink">{activeTab === 'PO' ? po.vendorName : `${po.itemDescription} · ${po.vendorName}`}</td>
                  <td className="p-4 text-xs font-semibold text-ink-2">{activeTab === 'PO' ? (po.createdAt || po.orderDate || '—') : `${po.poQty} units`}</td>
                  <td className="p-4 text-center">
                    {activeTab === 'PO' ? po.rrQtyReceived >= po.poQty ? (
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1.5 text-xs font-medium text-ledger-deep"><CheckCircle2 className="h-4 w-4 text-ledger-deep" /> Complete</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-oxblood-rule bg-oxblood-soft px-3 py-1.5 text-xs font-medium text-oxblood-deep"><Clock className="h-4 w-4 text-oxblood-deep" /> Pending receiving</span>
                    ) : po.rrQtyReceived >= po.poQty ? (
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1.5 text-xs font-medium text-ledger-deep"><CheckCircle2 className="h-4 w-4 text-ledger-deep" /> Complete</span>
                    ) : po.rrQtyReceived > 0 ? (
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-oxblood-rule bg-oxblood-soft px-3 py-1.5 text-xs font-medium text-oxblood-deep"><Clock className="h-4 w-4 text-oxblood-deep" /> Partially received</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-rule bg-paper-3 px-3 py-1.5 text-xs font-medium text-ink-2"><Clock className="h-4 w-4 text-ink-3" /> Not received</span>
                    )}
                  </td>
                  <td className="p-4 text-right font-mono font-semibold text-ink">
                    {activeTab === 'PO' ? `₱${Number(po.totalAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : `${po.rrQtyReceived || 0} / ${Math.max(0, po.poQty - (po.rrQtyReceived || 0))} units`}
                  </td>
                  <td className="p-4 text-center">
                    {activeTab === 'PO' ? (
                      <button type="button" onClick={() => setSelectedPoModal(po)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-2 text-xs font-semibold text-ledger-deep transition hover:bg-ledger hover:text-paper"><Eye className="h-4 w-4" /> Inspect</button>
                    ) : (
                      <button type="button" onClick={(event) => { event.stopPropagation(); onOpenReceivingModal(); }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm bg-ledger-deep px-3 py-2 text-xs font-semibold text-paper transition hover:bg-ledger"><PackageCheck className="h-4 w-4" /> Enter RR</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {poList.length === 0 && <p className="px-4 py-8 text-sm font-medium text-ink-3" role="status">No purchase order or receiving records returned.</p>}
        </div>
      </div>

      {/* PO Detail Inspector Modal */}
      {selectedPoModal && (
        <AccessibleModal
          isOpen={Boolean(selectedPoModal)}
          onClose={() => setSelectedPoModal(null)}
          title={`Purchase order details: ${selectedPoModal.poNumber}`}
          description="Purchase order and receiving record details."
          size="lg"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-6 p-6 text-ink text-sm sm:p-8">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-rule pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-ledger-deep text-paper rounded-sm">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-ink sm:text-lg">
                    PO breakdown: {selectedPoModal.poNumber}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-3 font-medium">Vendor: {selectedPoModal.vendorName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPoModal(null)}
                aria-label="Close purchase order inspector"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-sm transition cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <WorkflowStepper currentStep="PO" compact />

            {/* PO Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-paper-2 border border-rule rounded-sm font-semibold text-sm">
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">Item Description</span>
                <span className="font-semibold text-ink text-base">{selectedPoModal.itemDescription}</span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">SKU Code</span>
                <span className="font-mono font-semibold text-ledger-deep text-base">{selectedPoModal.sku || 'Not recorded'}</span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">Vendor Invoice Reference</span>
                <span className="font-mono font-bold text-ink-2 text-sm sm:text-base">{selectedPoModal.invoiceRef || 'Not recorded'}</span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block text-xs uppercase tracking-wider">Total PO Amount</span>
                <span className="font-mono font-semibold text-ledger-deep text-lg">
                  ₱{Number(selectedPoModal.totalAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* 3-Way Match Verification Progress */}
            <div className="p-4 sm:p-5 bg-ledger-soft/90 border border-ledger-rule rounded-sm space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-ledger-deep uppercase text-xs tracking-wider">3-Way Match Audit Progress</span>
                <span className="font-semibold text-ledger-deep text-base">
                  {selectedPoModal.rrQtyReceived} / {selectedPoModal.poQty} Units Received
                </span>
              </div>
              <div className="w-full bg-rule h-3 rounded-full overflow-hidden">
                <div
                  className="bg-ledger h-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, ((selectedPoModal.rrQtyReceived || 0) / (selectedPoModal.poQty || 1)) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <StatusTick state={selectedPoModal.rrQtyReceived >= selectedPoModal.poQty ? 'agreed' : 'pending'} />
                <p className="text-xs sm:text-sm text-ink-2 font-medium leading-relaxed">
                {selectedPoModal.rrQtyReceived >= selectedPoModal.poQty
                  ? 'Goods receipt quantity matches the approved PO quantity. Vendor invoice evidence still requires separate verification.'
                  : 'Pending goods receipt: enter the receiving report at the warehouse before payment disbursement.'}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedPoModal(null);
                  onOpenReceivingModal();
                }}
                className="px-5 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition flex items-center gap-2 cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Enter Receiving Report (RR)</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPoModal(null)}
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
