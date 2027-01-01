'use client';

import React, { useState } from 'react';
import { X, Printer, CheckCircle2, ShieldCheck, FileCheck, Plus, Trash2 } from 'lucide-react';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface RFQDocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  rfqData?: any;
}

export const RFQDocumentPreviewModal: React.FC<RFQDocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  rfqData = {},
}) => {
  rfqData = rfqData ?? {};

  // Build initial dynamic category list matching quote item selections
  const initialCategories = (rfqData.categories && rfqData.categories.length > 0)
    ? rfqData.categories
    : (rfqData.itemDescription || rfqData.sku)
    ? [
        {
          name: rfqData.itemDescription ? rfqData.itemDescription.split(' ')[0] || 'Reagents' : 'Bacteriology',
          selected: true,
          machine: `${rfqData.sku || 'ACC-CULT-101'} (${rfqData.itemDescription || 'Blood Culture Calibration Control Kit, 24 vials'})`,
          census: rfqData.dailyCensus || 40,
        },
        { name: 'Chemistry', selected: true, machine: 'HemaCore HC-580', census: 20 },
        { name: 'HbA1c', selected: true, machine: 'ACC-CHRO-905', census: 20 },
        { name: 'Hematology', selected: true, machine: 'CellTrack CT-240', census: 35 },
      ]
    : [
        { name: 'Chemistry', selected: true, machine: 'HemaCore HC-580', census: 20 },
        { name: 'Electrolytes', selected: false, machine: '-', census: 0 },
        { name: 'HbA1c', selected: true, machine: 'ACC-CHRO-905', census: 20 },
        { name: 'Hematology', selected: true, machine: 'CellTrack CT-240', census: 35 },
        { name: 'Immunology', selected: false, machine: '-', census: 0 },
        { name: 'Microscopy (UA)', selected: false, machine: '-', census: 0 },
      ];

  const [categoriesList, setCategoriesList] = useState<any[]>(initialCategories);

  // New Category Row State
  const [newCatName, setNewCatName] = useState('');
  const [newCatMachine, setNewCatMachine] = useState('');
  const [newCatCensus, setNewCatCensus] = useState(25);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const data = {
    rfqNo: rfqData.rfqNo || 'RFQ-2026-0115',
    date: rfqData.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    facilityName: rfqData.customerName || rfqData.facilityName || 'St. Claire General Hospital',
    address: rfqData.address || rfqData.clientAddress || 'Main Hospital Campus, Philippines',
    addressee: rfqData.addressee || rfqData.clientName || 'Dr. Evelyn Harper',
    addresseePosition: rfqData.addresseePosition || 'Chief Pathologist',
    medTech: rfqData.medTech || 'Sarah Jenkins, MLS',
    pathologist: rfqData.pathologist || 'Dr. Evelyn Harper',
    contactPerson: rfqData.contactPerson || 'Michael Vance (Procurement)',
    contactNumber: rfqData.contactNumber || '+63 900 555 0142',
    email: rfqData.email || 'demo-ops@accustandard.delegateops.business',
    ownership: rfqData.ownership || 'Private',
    character: rfqData.character || 'Hospital (150-Bed Level 2)',
    setupType: rfqData.setupType || 'Reagent Tie-Up (RTU) Upgrade',
    dailyCensus: rfqData.dailyCensus || 180,
    existingMachine: rfqData.existingMachine || 'HemaCore HC-580',
    existingSupplier: rfqData.existingSupplier || 'ClearDrop Clinical Supplies',
    contractYears: rfqData.contractYears || '3 Years',
    specialRequest: rfqData.specialRequest || 'Includes LIS Connectivity, 1-year PMS preventive maintenance, and 24/7 on-call technical service response.',
    remarks: rfqData.remarks || 'Client requests delivery and installation within 14 calendar days upon approval.',
    requestor: rfqData.requestedBy || 'Sales Officer (Ethan Carter)',
    hasCensusAttachment: rfqData.hasCensusAttachment ?? true,
  };

  const handleAddCategoryRow = () => {
    if (!newCatName.trim() || !newCatMachine.trim()) return;
    setCategoriesList((prev) => [
      ...prev,
      {
        name: newCatName,
        selected: true,
        machine: newCatMachine,
        census: Number(newCatCensus) || 20,
      },
    ]);
    setNewCatName('');
    setNewCatMachine('');
    setIsAddingCategory(false);
  };

  const handleRemoveCategoryRow = (idxToRemove: number) => {
    setCategoriesList((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Official RFQ Document Template"
      description="Review the selected request for quotation document preview."
      size="xl"
      contentClassName="text-ink"
    >
      <div className="modal-panel modal-document-preview text-ink">
        {/* Header Block Matching Screenshot Design System */}
        <div className="p-6 sm:p-7 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-ledger-deep text-paper rounded-sm shrink-0">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                AccuStandard official request for quotation (RFQ form)
              </h2>
              <p className="text-xs sm:text-sm text-ink-3 font-semibold mt-0.5">
                Standard AccuStandard request for quotation layout
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print PDF</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close RFQ Preview"
              className="p-2 text-ink-3 hover:text-ink hover:bg-paper-3 rounded-full transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Body Container */}
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 space-y-6 text-xs sm:text-sm bg-paper-2/50">
          {/* Printable A4 Page Frame */}
          <div className="bg-paper border border-rule-strong p-6 sm:p-10 space-y-6 rounded-sm max-w-3xl mx-auto font-sans text-ink" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
            {/* Header Identity */}
            <div className="border-b-2 border-ledger-deep pb-4 flex justify-between items-start" style={{ borderBottom: '2px solid #3f4b49' }}>
              <div>
                <AccustandardLogo size="md" />
                <p className="text-[11px] font-bold text-ink-3 mt-1 uppercase tracking-wider">
                  AccuStandard Medical &amp; Diagnostic Supply Corp.
                </p>
                <p className="text-[10px] text-ink-3 font-medium">
                  Suite 204, Medical Distribution Park, Philippines
                </p>
                <p className="text-[10px] text-ink-3 font-medium">
                  VAT Reg. TIN: 000-555-014-000 &bull; Tel: (+63) 2 8555-0140
                </p>
                <p className="text-[10px] text-ink-3 font-medium">
                  demo-ops@accustandard.delegateops.business
                </p>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 bg-ledger-deep text-paper text-xs font-semibold rounded-sm uppercase tracking-wider inline-block" style={{ backgroundColor: '#3f4b49', color: '#ffffff' }}>
                  Request for Quotation
                </span>
                <p className="text-xs font-mono font-bold text-ink mt-1">Ref No: {data.rfqNo}</p>
                <p className="text-[11px] text-ink-3 font-semibold">Date: {data.date}</p>
              </div>
            </div>

            {/* Section 1: Health Facility & Contact Persons */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ledger-deep bg-ledger-soft px-3 py-1 rounded-sm border border-ledger-rule/80">
                1. Health Facility &amp; Quotation Addressee
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-ink-3 font-bold block">Name of Health Facility:</span>
                  <span className="font-semibold text-ink text-sm">{data.facilityName}</span>
                </div>
                <div>
                  <span className="text-ink-3 font-bold block">Ownership &amp; Character:</span>
                  <span className="font-bold text-ink">{data.ownership} &bull; {data.character}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-ink-3 font-bold block">Full Address:</span>
                  <span className="font-semibold text-ink">{data.address}</span>
                </div>
                <div>
                  <span className="text-ink-3 font-bold block">Quotation Addressee &amp; Title:</span>
                  <span className="font-bold text-ink">{data.addressee} ({data.addresseePosition})</span>
                </div>
                <div>
                  <span className="text-ink-3 font-bold block">Contact Person:</span>
                  <span className="font-semibold text-ink">{data.contactPerson} ({data.contactNumber})</span>
                </div>
                <div>
                  <span className="text-ink-3 font-bold block">Chief Medical Technologist:</span>
                  <span className="font-semibold text-ink">{data.medTech}</span>
                </div>
                <div>
                  <span className="text-ink-3 font-bold block">Pathologist:</span>
                  <span className="font-semibold text-ink">{data.pathologist}</span>
                </div>
              </div>
            </div>

            {/* Section 2: Setup Type & Test Category Selections */}
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-ledger-soft px-3 py-1 rounded-sm border border-ledger-rule/80">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ledger-deep">
                  2. Setup Type &amp; Test Category Selections
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(!isAddingCategory)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-sm px-2 py-1 bg-ledger-deep text-paper font-medium text-[11px] cursor-pointer no-print"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              </div>

              {isAddingCategory && (
                <div className="p-3 bg-ledger-soft border border-ledger-rule rounded-sm space-y-2 no-print text-xs font-semibold">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      aria-label="Test category name"
                      placeholder="Test category name"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="px-3 py-2 bg-paper border border-rule-strong rounded-sm text-ink font-medium"
                    />
                    <input
                      type="text"
                      aria-label="Proposed machine or SKU"
                      placeholder="Proposed machine or SKU"
                      value={newCatMachine}
                      onChange={(e) => setNewCatMachine(e.target.value)}
                      className="px-3 py-2 bg-paper border border-rule-strong rounded-sm text-ink font-medium"
                    />
                    <input
                      type="number"
                      aria-label="Daily census"
                      placeholder="Daily census"
                      value={newCatCensus}
                      onChange={(e) => setNewCatCensus(Number(e.target.value))}
                      className="px-3 py-2 bg-paper border border-rule-strong rounded-sm text-ink font-medium"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingCategory(false)}
                      className="min-h-[44px] px-3 py-2 bg-rule text-ink rounded-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCategoryRow}
                      className="min-h-[44px] px-3 py-2 bg-ledger-deep text-paper rounded-sm font-medium"
                    >
                      Save row
                    </button>
                  </div>
                </div>
              )}

              <div className="p-3 bg-paper-3/80 rounded-sm border border-rule text-xs font-bold text-ink flex justify-between items-center">
                <span>Selected Acquisition Mode: <strong className="text-ledger-deep">{data.setupType}</strong></span>
                <span>Contract Duration: <strong className="text-ledger-deep">{data.contractYears}</strong></span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-semibold">
                  <thead className="bg-paper-3 text-ink-2 font-bold border-b border-rule uppercase text-[10px]">
                    <tr>
                      <th className="p-2">Test Category</th>
                      <th className="p-2 text-center">Requested</th>
                      <th className="p-2">Proposed Machine / SKU</th>
                      <th className="p-2 text-right">Daily Test Census</th>
                      <th className="p-2 text-center no-print w-10">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {categoriesList.map((cat: any, idx: number) => (
                      <tr key={idx} className={cat.selected ? 'bg-ledger-soft/40' : ''}>
                        <td className="p-2 font-bold text-ink">{cat.name}</td>
                        <td className="p-2 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${cat.selected ? 'bg-ledger-soft text-ledger-deep border border-ledger-rule' : 'bg-paper-3 text-ink-3'}`}>
                            {cat.selected ? 'YES' : 'NO'}
                          </span>
                        </td>
                        <td className="p-2 font-mono text-ink font-bold">{cat.machine}</td>
                        <td className="p-2 text-right font-mono font-bold text-ink">{cat.census || '-'}</td>
                        <td className="p-2 text-center no-print">
                          <button
                            type="button"
                            onClick={() => handleRemoveCategoryRow(idx)}
                            aria-label={`Remove ${cat.name} category`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center p-2 text-oxblood-deep hover:bg-oxblood-soft rounded-sm transition cursor-pointer"
                            title="Remove category row"
                          >
                            <Trash2 className="w-3.5 h-3.5 mx-auto" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 3: Existing Equipment & Supplier Notes */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ledger-deep bg-ledger-soft px-3 py-1 rounded-sm border border-ledger-rule/80">
                3. Facility Census &amp; Existing Supplier Context
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 bg-paper-2 rounded-sm border border-rule">
                  <span className="text-[10px] font-bold text-ink-3 uppercase block">Total Laboratory Census</span>
                  <span className="font-mono font-semibold text-ink text-base">{data.dailyCensus} tests / day</span>
                </div>
                <div className="p-2.5 bg-paper-2 rounded-sm border border-rule">
                  <span className="text-[10px] font-bold text-ink-3 uppercase block">Existing Machine</span>
                  <span className="font-bold text-ink">{data.existingMachine}</span>
                </div>
                <div className="p-2.5 bg-paper-2 rounded-sm border border-rule">
                  <span className="text-[10px] font-bold text-ink-3 uppercase block">Existing Supplier</span>
                  <span className="font-bold text-ink">{data.existingSupplier}</span>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-bold text-ink-2 block">Special Requests &amp; Payment Deals:</span>
                <p className="p-3 bg-paper-2 rounded-sm border border-rule text-xs font-medium text-ink leading-relaxed">
                  {data.specialRequest}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-ink-2 block">Remarks &amp; Delivery Timeline:</span>
                <p className="p-3 bg-paper-2 rounded-sm border border-rule text-xs font-medium text-ink leading-relaxed">
                  {data.remarks}
                </p>
              </div>
            </div>

            {/* Section 4: RTU Census Attachment Verification */}
            <div className="p-3 bg-ledger-soft border border-ledger-rule rounded-sm flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-ledger-deep font-bold">
                <ShieldCheck className="w-4 h-4 text-ledger-deep" />
                <span>3-Month Validated Test Census Attachment:</span>
              </div>
              <span className="px-3 py-1 bg-ledger-soft text-ledger-deep border border-ledger-rule font-semibold rounded-sm text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-ledger-deep" />
                Attached &amp; Verified
              </span>
            </div>

            {/* Signatures Footer */}
            <div className="pt-6 border-t border-rule grid grid-cols-2 gap-6 text-xs">
              <div>
                <span className="text-ink-3 font-bold block mb-6">Requested &amp; Submitted By:</span>
                <div className="border-b border-rule-strong font-semibold text-ink pb-1">{data.requestor}</div>
                <span className="text-[10px] text-ink-3 font-semibold block mt-0.5">AccuStandard Sales Officer</span>
              </div>
              <div>
                <span className="text-ink-3 font-bold block mb-6">Approved for Marketing ROI Review:</span>
                <div className="border-b border-rule-strong font-semibold text-ink pb-1">Lauren Mitchell</div>
                <span className="text-[10px] text-ink-3 font-semibold block mt-0.5">AccuStandard Marketing Manager</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AccessibleModal>
  );
};
