'use client';

import React from 'react';
import { DialogBody, DialogFooter, DialogFrame } from '@/components/common/DialogFrame';
import { exportToCSV, exportToExcel } from '@/lib/exportUtils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  filename: string;
  data: object[];
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, title, filename, data }) => (
  <DialogFrame isOpen={isOpen} onClose={onClose} title={`Export ${title.toLowerCase()}`} intro="Choose the file type. The download starts right away." size="sm">
    <DialogBody>
      {data.length === 0 ? (
        <p>There is nothing to export. Change the filters and try again.</p>
      ) : (
        <div className="grid gap-3">
          <button type="button" className="lh-btn-primary" onClick={() => { exportToExcel(filename, title, data); onClose(); }}>Download for Excel (.xls)</button>
          <button type="button" className="lh-btn-secondary" onClick={() => { exportToCSV(filename, data); onClose(); }}>Download as CSV</button>
          <p className="text-ink-muted">{`${data.length} ${data.length === 1 ? 'row' : 'rows'}. Excel may ask you to confirm the .xls file type.`}</p>
        </div>
      )}
    </DialogBody>
    <DialogFooter>
      <button type="button" className="lh-btn-secondary" onClick={onClose}>Cancel</button>
    </DialogFooter>
  </DialogFrame>
);
