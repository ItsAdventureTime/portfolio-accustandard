'use client';

import React, { useState } from 'react';
import { DialogBody, DialogFooter, DialogFrame } from '@/components/common/DialogFrame';
import { formatDateTime, formatPeso, type WorkflowTone, toneClass } from '@/lib/workflow';

interface QBOSyncQueueModalProps {
  isOpen: boolean;
  onClose: () => void;
  qboQueue: any[];
  onMarkExported: (id: string) => Promise<boolean>;
}

const STATUS: Record<string, { label: string; tone: WorkflowTone }> = {
  SYNCED: { label: 'Exported', tone: 'done' },
  QUEUED: { label: 'To export', tone: 'waiting' },
  ERROR: { label: 'Needs a fix', tone: 'problem' },
};
const ORDER = ['ERROR', 'QUEUED', 'SYNCED'];

export const QBOSyncQueueModal: React.FC<QBOSyncQueueModalProps> = ({ isOpen, onClose, qboQueue, onMarkExported }) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const items = [...qboQueue].sort((a, b) => ORDER.indexOf(a.syncStatus) - ORDER.indexOf(b.syncStatus));

  const markExported = async (id: string) => {
    setBusyId(id);
    try {
      await onMarkExported(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DialogFrame isOpen={isOpen} onClose={onClose} title="QuickBooks export list" intro="Documents that still have to be entered in QuickBooks. This list does not connect to QuickBooks: mark each one after you enter it." size="lg">
      <DialogBody>
        {items.length === 0 ? (
          <p>Nothing is waiting for export.</p>
        ) : (
          <ul className="divide-y divide-line rounded-md border border-line">
            {items.map((item) => {
              const status = STATUS[item.syncStatus] ?? { label: 'Unknown', tone: 'neutral' as const };
              return (
                <li key={item.id} className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold">{`${item.docNumber}, ${formatPeso(item.amount)}`}</p>
                    <p className="text-ink-muted">{`${item.docType}, ${item.entityName}`}</p>
                    {item.errorMessage && <p className="mt-1 font-semibold text-problem">{item.errorMessage}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <p className={`font-semibold ${toneClass(status.tone)}`}>{item.syncStatus === 'SYNCED' ? `${status.label} ${formatDateTime(item.lastAttempt)}` : status.label}</p>
                    {item.syncStatus !== 'SYNCED' && (
                      <button type="button" className="lh-btn-secondary" aria-label={`Mark ${item.docNumber} as exported`} disabled={busyId !== null} aria-busy={busyId === item.id} onClick={() => void markExported(item.id)}>
                        {busyId === item.id ? 'Saving…' : 'Mark exported'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button>
      </DialogFooter>
    </DialogFrame>
  );
};
