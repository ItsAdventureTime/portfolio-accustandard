'use client';

import React, { useState } from 'react';
import { DialogFooter, DialogFrame } from '@/components/common/DialogFrame';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  intro: string;
  confirmLabel: string;
  /** Returns false when the action failed. The dialog then stays open. */
  onConfirm: () => Promise<boolean>;
}

/** Asks before an action that cannot be undone. */
export function ConfirmDialog({ isOpen, onClose, title, intro, confirmLabel, onConfirm }: ConfirmDialogProps) {
  const [isBusy, setIsBusy] = useState(false);

  const handleConfirm = async () => {
    setIsBusy(true);
    try {
      if (await onConfirm()) onClose();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <DialogFrame isOpen={isOpen} onClose={onClose} title={title} intro={intro} size="sm" role="alertdialog">
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" disabled={isBusy} onClick={onClose}>Cancel</button>
        <button type="button" className="lh-btn-danger" disabled={isBusy} aria-busy={isBusy} onClick={() => void handleConfirm()}>
          {isBusy ? 'Saving…' : confirmLabel}
        </button>
      </DialogFooter>
    </DialogFrame>
  );
}
