'use client';

import React, { useState } from 'react';
import { X, Upload, CheckCircle2, FileSpreadsheet, Database, Landmark, Receipt, ArrowRight, ShieldCheck } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface StartupImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StartupImportModal: React.FC<StartupImportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [importType, setImportType] = useState<'MASTER' | 'INVENTORY' | 'FINANCIAL' | 'TRANSACTIONS'>('INVENTORY');
  const [currentStep, setCurrentStep] = useState<'UPLOAD' | 'VALIDATE' | 'PREVIEW'>('UPLOAD');
  const [fileName, setFileName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const mockValidationResults = {
    totalRecords: 148,
    validRecords: 146,
    errorRecords: 2,
    errors: [
      { row: 42, sku: 'UNREGISTERED-99', issue: 'Unknown SKU in Item Master — Line skipped' },
      { row: 115, sku: 'ACC-CHEM-204', issue: 'Negative Beginning Unit Cost — Requires override approval' },
    ],
  };

  const handleNextStep = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      if (currentStep === 'UPLOAD') setCurrentStep('VALIDATE');
      else if (currentStep === 'VALIDATE') setCurrentStep('PREVIEW');
      else if (currentStep === 'PREVIEW') onClose();
    }, 450);
  };

  const steps = [
    { id: 'UPLOAD', label: 'Upload File' },
    { id: 'VALIDATE', label: 'Validate Staging' },
    { id: 'PREVIEW', label: 'Preview & Resolve' },
  ];
  const canAdvance = currentStep !== 'UPLOAD' || Boolean(fileName);

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Cutover Data Import Engine"
      description="Preview the staged import flow without posting or changing live records."
      size="md"
      contentClassName="text-ink"
    >
      <div className="modal-panel text-ink">
        {/* Header */}
        <div className="p-6 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-ledger text-paper rounded-sm shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-ink tracking-tight">
                  Cutover Data Import Engine
                </h2>
                <span className="px-2.5 py-0.5 rounded-sm text-[11px] font-bold bg-ledger-soft text-ledger-deep border border-ledger-rule/80">
                  FR-025 – FR-031
                </span>
              </div>
              <p className="text-xs text-ink-3 font-medium mt-0.5">
                Demo preview only: Upload &rarr; Validate &rarr; Review
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Import Modal"
            className="modal-close shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Stepper Indicator Bar */}
        <div className="px-6 py-3.5 bg-paper-2/90 border-b border-rule flex items-center justify-between shrink-0">
          {steps.map((step, idx) => {
            const isCurrent = currentStep === step.id;
            const isCompleted = steps.findIndex(s => s.id === currentStep) > idx;

            return (
              <React.Fragment key={step.id}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCompleted
                        ? 'bg-ledger text-paper'
                        : isCurrent
                        ? 'bg-ledger text-paper ring-2 ring-ledger/20'
                        : 'bg-paper-3 text-ink-2'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-ledger-deep font-bold'
                        : isCompleted
                        ? 'text-ledger-deep font-semibold'
                        : 'text-ink-3'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className="h-0.5 flex-1 max-w-[28px] bg-rule rounded-full mx-1" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Modal Content Body */}
        <div className="p-6 space-y-5 text-sm overflow-y-auto flex-1 bg-paper">
          {currentStep === 'UPLOAD' && (
            <div className="space-y-4">
              <div role="group" aria-labelledby="import-type-label">
                <span id="import-type-label" className="block text-xs font-bold text-ink-2 uppercase tracking-wider mb-2.5">
                  Select Cutover Data Import Type
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setImportType('INVENTORY')}
                    className={`p-4 rounded-sm border-2 font-medium text-left transition-all cursor-pointer ${
                      importType === 'INVENTORY'
                        ? 'bg-ledger-soft/60 border-ledger'
                        : 'bg-paper border-rule hover:border-rule-strong hover:bg-paper-2/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <FileSpreadsheet className={`w-4 h-4 ${importType === 'INVENTORY' ? 'text-ledger' : 'text-ink-3'}`} />
                      <span className="font-bold text-sm text-ink">Beginning Inventory</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-ledger-soft text-ledger-deep">FR-027</span>
                    </div>
                    <span className="text-xs text-ink-3 block leading-relaxed">
                      Opening SKU quantities, batch lots &amp; WMA unit costs
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setImportType('MASTER')}
                    className={`p-4 rounded-sm border-2 font-medium text-left transition-all cursor-pointer ${
                      importType === 'MASTER'
                        ? 'bg-ledger-soft/60 border-ledger'
                        : 'bg-paper border-rule hover:border-rule-strong hover:bg-paper-2/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <Database className={`w-4 h-4 ${importType === 'MASTER' ? 'text-ledger' : 'text-ink-3'}`} />
                      <span className="font-bold text-sm text-ink">Master Data</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-paper-3 text-ink-2">FR-026</span>
                    </div>
                    <span className="text-xs text-ink-3 block leading-relaxed">
                      Customers, Vendors, SKUs &amp; GL Account Master
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setImportType('FINANCIAL')}
                    className={`p-4 rounded-sm border-2 font-medium text-left transition-all cursor-pointer ${
                      importType === 'FINANCIAL'
                        ? 'bg-ledger-soft/60 border-ledger'
                        : 'bg-paper border-rule hover:border-rule-strong hover:bg-paper-2/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <Landmark className={`w-4 h-4 ${importType === 'FINANCIAL' ? 'text-ledger' : 'text-ink-3'}`} />
                      <span className="font-bold text-sm text-ink">Financial Balances</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-paper-3 text-ink-2">FR-028</span>
                    </div>
                    <span className="text-xs text-ink-3 block leading-relaxed">
                      Opening GL, AR &amp; AP ledger cutover balances
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setImportType('TRANSACTIONS')}
                    className={`p-4 rounded-sm border-2 font-medium text-left transition-all cursor-pointer ${
                      importType === 'TRANSACTIONS'
                        ? 'bg-ledger-soft/60 border-ledger'
                        : 'bg-paper border-rule hover:border-rule-strong hover:bg-paper-2/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <Receipt className={`w-4 h-4 ${importType === 'TRANSACTIONS' ? 'text-ledger' : 'text-ink-3'}`} />
                      <span className="font-bold text-sm text-ink">Open Transactions</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-paper-3 text-ink-2">FR-029</span>
                    </div>
                    <span className="text-xs text-ink-3 block leading-relaxed">
                      Ongoing uncollected invoices &amp; open POs
                    </span>
                  </button>
                </div>
              </div>

              <div className="border-2 border-dashed border-ledger-rule hover:border-ledger rounded-sm p-6 bg-ledger-soft/20 text-center space-y-2.5 transition cursor-pointer">
                <label className="block cursor-pointer">
                <FileSpreadsheet className="w-8 h-8 text-ledger mx-auto" />
                <input type="file" accept=".xlsx,.csv" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name || '')} />
                <div>
                  {fileName ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-ledger-soft/80 text-ledger-deep font-semibold text-xs rounded-sm border border-ledger-rule">
                      <CheckCircle2 className="w-3.5 h-3.5 text-ledger-deep" />
                      Selected File: {fileName}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-ink">
                      Click or drag Excel / CSV cutover migration file here
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-3 font-medium">Supports .xlsx, .csv formatted cutover files up to 50MB</p>
                </label>
              </div>
            </div>
          )}

          {(currentStep === 'VALIDATE' || currentStep === 'PREVIEW') && (
            <div className="space-y-4">
                <p className="rounded-sm border border-ledger-rule bg-ledger-soft p-3 text-xs font-semibold text-ledger-deep">Demo validation sample only. This screen does not parse, post, reconcile, or alter records.</p>
                <div className="grid grid-cols-3 gap-3 p-4 bg-paper-2 border border-rule rounded-sm text-center">
                <div>
                  <span className="text-xs font-medium text-ink-3 uppercase block">Total Staged Records</span>
                  <span className="font-bold text-ink text-lg">{mockValidationResults.totalRecords}</span>
                </div>
                <div>
                  <span className="text-xs font-medium text-ink-3 uppercase block">Valid &amp; Ready</span>
                  <span className="font-bold text-ledger-deep text-lg">{mockValidationResults.validRecords}</span>
                </div>
                <div>
                  <span className="text-xs font-medium text-ink-3 uppercase block">Flagged Exceptions</span>
                  <span className="font-bold text-oxblood-deep text-lg">{mockValidationResults.errorRecords}</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-ink-2 block">Staging Exceptions &amp; Validation Errors:</span>
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {mockValidationResults.errors.map((err, idx) => (
                    <div key={idx} className="p-3 bg-oxblood-soft/70 border border-oxblood-rule rounded-sm text-xs text-oxblood-deep flex justify-between items-center">
                      <span>Row {err.row} ({err.sku}): <strong>{err.issue}</strong></span>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-oxblood-soft rounded text-oxblood-deep">SKIPPED</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="p-3 bg-oxblood-soft/80 border border-oxblood-rule/80 rounded-sm text-xs text-oxblood-deep font-medium flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-oxblood-deep shrink-0" />
            <span>Rule FR-031 preview: staged imports should prevent silent overwrites before a configured posting service is available.</span>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 sm:p-5 bg-paper-2 border-t border-rule flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-paper border border-rule hover:bg-paper-3 text-ink-2 font-semibold rounded-sm transition text-xs sm:text-sm cursor-pointer"
          >
            {currentStep === 'PREVIEW' ? 'Close preview' : 'Cancel'}
          </button>
          {currentStep !== 'PREVIEW' && (
            <button
              type="button"
              onClick={handleNextStep}
              disabled={isProcessing || !canAdvance}
              className="px-5 py-2 bg-ledger hover:bg-ledger text-paper font-bold rounded-sm transition text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{isProcessing ? 'Reviewing sample...' : currentStep === 'UPLOAD' && !fileName ? 'Select a file' : 'Next step'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </AccessibleModal>
  );
};
