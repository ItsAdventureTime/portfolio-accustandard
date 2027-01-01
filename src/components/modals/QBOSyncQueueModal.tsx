'use client';

import React from 'react';
import { X, RefreshCw, CheckCircle2, AlertCircle, Clock, Database, ArrowRight } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

export interface QBOQueueItem {
  id: string;
  docType: string;
  docNumber: string;
  entityName: string;
  amount: number;
  qboRefId: string;
  syncStatus: string;
  lastAttempt: string;
  errorMessage?: string;
}

interface QBOSyncQueueModalProps {
  isOpen: boolean;
  onClose: () => void;
  qboQueue: QBOQueueItem[];
  onTriggerSync: (id: string) => void;
}

export const QBOSyncQueueModal: React.FC<QBOSyncQueueModalProps> = ({
  isOpen,
  onClose,
  qboQueue,
  onTriggerSync,
}) => {
  if (!isOpen) return null;

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="QuickBooks Online export queue"
      description="Control-validated transactions staged for manual export."
      size="xl"
      contentClassName="text-ink"
    >
      <div className="modal-panel">
        {/* Header */}
        <div className="px-6 py-5 bg-paper-2 border-b border-rule flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-ledger-deep text-paper rounded-sm">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-ink flex items-center gap-2">
                QuickBooks Online (QBO) Export Queue
                <span className="px-3 py-1 text-xs font-semibold bg-oxblood-soft text-oxblood-deep rounded-sm border border-oxblood-rule">
                  Manual export / demo
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
                Control-validated transactions are staged for manual export; direct QBO API integration is future scope.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close QuickBooks export queue"
            title="Close"
            className="modal-close cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-5 flex-1 text-sm font-semibold">
          <div className="p-4 sm:p-5 bg-oxblood-soft border border-oxblood-rule rounded-sm text-xs sm:text-sm text-oxblood-deep space-y-1">
            <p className="font-semibold flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-5 h-5 text-ledger-deep shrink-0" />
              COSO Internal Control Handoff / Export Boundary
            </p>
            <p className="text-ledger-deep leading-relaxed font-semibold">
              Operational users never post directly to QuickBooks. Approved documents are staged here for manual export; the demo action only records a local queue reference.
            </p>
          </div>

          <div className="divide-y divide-rule border border-rule rounded-sm overflow-hidden">
            {qboQueue.map((item) => (
              <div key={item.id} className="p-5 bg-paper hover:bg-ledger-soft/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-paper-3 text-ink rounded-sm border border-rule-strong">
                      {item.docType}
                    </span>
                    <span className="font-semibold text-ledger-deep text-base font-mono">{item.docNumber}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-2 font-bold">{item.entityName}</p>
                  <p className="text-sm font-semibold text-ink font-mono">
                    ₱{item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    {item.syncStatus === 'SYNCED' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ledger-soft text-ledger-deep text-xs sm:text-sm font-semibold rounded-sm border border-ledger-rule">
                        <CheckCircle2 className="w-4 h-4 text-ledger-deep" />
                        Demo ref: {item.qboRefId}
                      </span>
                    )}
                    {item.syncStatus === 'QUEUED' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-oxblood-soft text-oxblood-deep text-xs sm:text-sm font-semibold rounded-sm border border-oxblood-rule">
                        <Clock className="w-4 h-4 text-oxblood-deep" />
                        Queued for Manual Export
                      </span>
                    )}
                    {item.syncStatus === 'ERROR' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-oxblood-soft text-oxblood-deep text-xs sm:text-sm font-semibold rounded-sm border border-oxblood-rule">
                        <AlertCircle className="w-4 h-4 text-oxblood-deep" />
                        Export Blocked
                      </span>
                    )}
                    <p className="text-xs text-ink-3 font-semibold mt-1">Last attempt: {item.lastAttempt}</p>
                  </div>

                  {item.syncStatus !== 'SYNCED' && (
                    <button
                      onClick={() => onTriggerSync(item.id)}
                      className="px-4 py-2.5 bg-ink hover:bg-ink-2 text-paper text-xs sm:text-sm font-semibold rounded-sm transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Flag as exported (demo)</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-paper-2 border-t border-rule flex items-center justify-between text-xs sm:text-sm text-ink-3 font-bold">
          <span>Accounting Firm Internal Control Handoff Engine v4.2 · Direct QBO API future scope</span>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-paper-2 border border-rule-strong hover:bg-paper-3 text-ink font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer"
          >
            Close Queue
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
