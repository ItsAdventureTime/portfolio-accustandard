'use client';

import React from 'react';
import { DialogFooter, DialogFrame } from '@/components/common/DialogFrame';
import { printDocumentElement } from '@/lib/exportUtils';

interface DocumentPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  elementId: string;
  children: React.ReactNode;
}

export const DocumentPrintModal: React.FC<DocumentPrintModalProps> = ({ isOpen, onClose, title, elementId, children }) => (
  <DialogFrame isOpen={isOpen} onClose={onClose} title={title} intro="This is how the page prints on A4. Choose Save as PDF in the print window to keep a file." size="xl">
    <div tabIndex={0} role="region" aria-label={`${title}, page preview`} className="lh-paper-tray">{children}</div>
    <DialogFooter>
      <button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button>
      <button type="button" className="lh-btn-primary" onClick={() => printDocumentElement(elementId)}>Print</button>
    </DialogFooter>
  </DialogFrame>
);
