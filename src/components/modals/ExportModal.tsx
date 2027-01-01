'use client';

import React from 'react';
import { X, FileSpreadsheet, FileText, Download, ArrowRight } from 'lucide-react';
import { exportToCSV, exportToExcel, printDocumentElement } from '@/lib/exportUtils';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  filename: string;
  data: object[];
  printableElementId?: string;
  onExportSuccess?: (format: string) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  title,
  filename,
  data,
  printableElementId,
  onExportSuccess,
}) => {
  if (!isOpen) return null;

  const handleExportCSV = () => {
    exportToCSV(`${filename}.csv`, data);
    if (onExportSuccess) onExportSuccess('CSV');
    onClose();
  };

  const handleExportExcel = () => {
    exportToExcel(`${filename}.xls`, title, data);
    if (onExportSuccess) onExportSuccess('Excel');
    onClose();
  };

  const handleExportPDF = () => {
    if (printableElementId) {
      printDocumentElement(printableElementId);
    } else {
      exportToCSV(`${filename}_report.csv`, data);
    }
    if (onExportSuccess) onExportSuccess('PDF / Print');
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Export ${title}`}
      description="Choose an export format for the selected records."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel gap-6 p-6 text-sm font-semibold sm:p-8">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-rule pb-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Download className="w-5 h-5 text-ledger-deep" />
              <span>Export {title}</span>
            </h3>
            <p className="mt-0.5 text-xs font-medium text-ink-3">Choose an output format for this export.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close export dialog" className="modal-close shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selection Buttons */}
        <div className="space-y-3">
          {/* Format 1: CSV for QuickBooks / XERO / ERP */}
          <button
            onClick={handleExportCSV}
            className="flex min-h-[44px] w-full items-center justify-between rounded-sm border border-rule bg-paper p-4 text-left transition hover:border-ledger hover:bg-ledger-soft"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-ledger-soft text-ledger-deep rounded-sm group-hover:bg-ledger group-hover:text-paper transition">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-ink block">CSV File (.csv)</span>
                <span className="text-[11px] text-ink-3 font-medium">QuickBooks, XERO, & ERP Import Format</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ledger-deep">Export <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
          </button>

          {/* Format 2: Excel Spreadsheet (.xls) */}
          <button
            onClick={handleExportExcel}
            className="flex min-h-[44px] w-full items-center justify-between rounded-sm border border-rule bg-paper p-4 text-left transition hover:border-ledger hover:bg-ledger-soft"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-ledger-soft text-ledger-deep rounded-sm group-hover:bg-ledger group-hover:text-paper transition">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-ink block">Excel Spreadsheet (.xlsx / .xls)</span>
                <span className="text-[11px] text-ink-3 font-medium">Formatted Microsoft Excel Data Sheet</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ledger-deep">Export <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
          </button>

          {/* Format 3: PDF Output (.pdf) */}
          <button
            onClick={handleExportPDF}
            className="flex min-h-[44px] w-full items-center justify-between rounded-sm border border-rule bg-paper p-4 text-left transition hover:border-oxblood hover:bg-oxblood-soft"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-oxblood-soft text-oxblood-deep rounded-sm group-hover:bg-oxblood group-hover:text-paper transition">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-ink block">PDF Output Document (.pdf)</span>
                <span className="text-[11px] text-ink-3 font-medium">Styled Printable Document Output</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-oxblood-deep">Export <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
          </button>
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-between items-center text-xs text-ink-3 border-t border-rule">
          <span className="font-mono">{data.length} records ready</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-paper-3 text-ink-2 font-bold rounded-sm hover:bg-rule transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
