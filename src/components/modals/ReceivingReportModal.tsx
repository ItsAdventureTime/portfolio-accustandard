'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, ChevronLeft, ChevronRight, PackageCheck, X } from 'lucide-react';
import { WorkflowStepper } from '@/components/common/WorkflowStepper';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { selectReceivablePurchaseOrders } from '@/lib/navigation';

const SECOND_CLICK_WINDOW_MS = 600;

interface ReceivingReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  poList: any[];
  initialPoId?: string | null;
  onReceivePO: (
    poId: string,
    receivedQty: number,
    details?: { batchNumber?: string; serialNumber?: string },
  ) => void | Promise<boolean | void>;
}

export const ReceivingReportModal: React.FC<ReceivingReportModalProps> = ({
  isOpen,
  onClose,
  poList,
  initialPoId = null,
  onReceivePO,
}) => {
  const receivablePOs = useMemo(() => selectReceivablePurchaseOrders(poList), [poList]);
  const [step, setStep] = useState(1);
  const [selectedPoId, setSelectedPoId] = useState('');
  const [receivedQty, setReceivedQty] = useState(1);
  const [batchNumber, setBatchNumber] = useState('LOT-2026-REC-01');
  const [serialNumber, setSerialNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [hardBlockError, setHardBlockError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const readyAtRef = useRef(0);
  const stepMovedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    const preferred =
      (initialPoId && receivablePOs.find((po) => String(po.id) === String(initialPoId))) ||
      receivablePOs[0] ||
      null;
    setStep(1);
    setHardBlockError(null);
    setSelectedPoId(preferred ? String(preferred.id) : '');
    setReceivedQty(
      preferred ? Math.max(1, Number(preferred.poQty) - Number(preferred.rrQtyReceived || 0)) : 1,
    );
  }, [initialPoId, isOpen, receivablePOs]);

  useEffect(() => {
    if (!stepMovedRef.current) return;
    stepMovedRef.current = false;
    formRef.current?.querySelector<HTMLElement>('[data-step-focus]')?.focus();
  }, [step]);

  if (!isOpen) return null;

  const selectedPO =
    receivablePOs.find((po) => String(po.id) === String(selectedPoId)) || receivablePOs[0] || null;
  const maxAllowed = selectedPO
    ? Math.max(0, Number(selectedPO.poQty) - Number(selectedPO.rrQtyReceived || 0))
    : 0;
  const receiptDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const referencePreview = selectedPO ? `RR-${selectedPO.poNumber}` : 'RR-NEW';

  // The buttons of two steps share one place, so a second click must not count there.
  const goToStep = (nextStep: number) => {
    readyAtRef.current = performance.now() + SECOND_CLICK_WINDOW_MS;
    stepMovedRef.current = true;
    setStep(nextStep);
  };

  const handleNext = () => {
    if (step === 1 && !selectedPO) return;
    if (step === 2 && (receivedQty < 1 || receivedQty > maxAllowed)) {
      setHardBlockError(
        `You cannot receive ${receivedQty} units. Remaining approved quantity is ${maxAllowed} units.`,
      );
      return;
    }
    setHardBlockError(null);
    goToStep(step + 1);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedPO || performance.now() < readyAtRef.current) return;
    if (step < 3) {
      handleNext();
      return;
    }
    if (Number(selectedPO.rrQtyReceived || 0) + Number(receivedQty) > Number(selectedPO.poQty)) {
      setHardBlockError(
        `You cannot receive ${receivedQty} units. Total would reach ${
          Number(selectedPO.rrQtyReceived || 0) + Number(receivedQty)
        }, exceeding the approved PO quantity of ${selectedPO.poQty} units.`,
      );
      goToStep(2);
      return;
    }
    setHardBlockError(null);
    setIsSubmitting(true);
    try {
      const committed = await onReceivePO(String(selectedPO.id), Number(receivedQty), {
        batchNumber,
        serialNumber,
      });
      if (committed !== false) {
        setStep(1);
        setHardBlockError(null);
        setNotes('');
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Enter receiving report"
      description="Record delivered units against an approved purchase order."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel space-y-5 p-5 text-sm sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-[3px] bg-brand-navy p-2.5 text-white">
              <PackageCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-navy">Enter receiving report</h2>
              <p className="text-xs text-ink-muted">
                Record delivered goods against an approved purchase order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receiving report dialog"
            className="modal-close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {receivablePOs.length === 0 ? (
          <div className="space-y-4">
            <p className="border border-line bg-canvas-tint px-4 py-4 text-sm text-ink">
              No approved orders are waiting for delivery.
            </p>
            <div className="flex justify-end border-t border-line pt-4">
              <button type="button" onClick={onClose} className="lh-btn-secondary">
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            <WorkflowStepper currentStep="RR" compact />

            <div
              className="flex items-center gap-2"
              aria-label={`Receiving report step ${step} of 3`}
            >
              {[1, 2, 3].map((item) => (
                <span
                  key={item}
                  className={`h-1.5 flex-1 ${item <= step ? 'bg-brand-blue' : 'bg-line'}`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              <span className={step === 1 ? 'text-brand-blue' : ''}>1. Select order</span>
              <span className={step === 2 ? 'text-brand-blue' : ''}>2. Receipt details</span>
              <span className={step === 3 ? 'text-brand-blue' : ''}>3. Review and submit</span>
            </div>

            <p className="border border-line bg-canvas-tint px-4 py-3 text-xs text-ink">
              You cannot receive more than the approved quantity ({selectedPO?.poQty || 0} units).
              Order, receipt and invoice must agree before payment.
            </p>

            {hardBlockError && (
              <div
                id="receiving-report-error"
                role="alert"
                aria-live="assertive"
                aria-atomic="true"
                className="flex items-start gap-3 border border-problem bg-problem-tint p-3.5 text-xs font-semibold text-problem"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{hardBlockError}</span>
              </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
              {step === 1 && (
                <div className="space-y-4">
                  <label className="block space-y-1.5 text-xs font-semibold text-ink">
                    <span>Approved purchase order</span>
                    <select
                      data-step-focus
                      value={selectedPO ? String(selectedPO.id) : ''}
                      onChange={(event) => {
                        setSelectedPoId(event.target.value);
                        setHardBlockError(null);
                        const po = receivablePOs.find(
                          (item) => String(item.id) === event.target.value,
                        );
                        if (po) {
                          setReceivedQty(
                            Math.max(1, Number(po.poQty) - Number(po.rrQtyReceived || 0)),
                          );
                        }
                      }}
                      className="w-full rounded-[3px] border border-line-control bg-canvas px-3 py-2 text-sm font-medium text-ink"
                    >
                      {receivablePOs.map((po) => (
                        <option key={po.id} value={po.id}>
                          {po.poNumber} — {po.vendorName} ({po.itemDescription})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-semibold text-ink">
                      <span>Receipt date</span>
                      <input
                        readOnly
                        value={receiptDate}
                        className="w-full rounded-[3px] border border-line bg-canvas-tint px-3 py-2 text-sm text-ink-muted"
                      />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-ink">
                      <span>Reference number</span>
                      <input
                        readOnly
                        value={referencePreview}
                        className="w-full rounded-[3px] border border-line bg-canvas-tint px-3 py-2 text-sm text-ink-muted"
                      />
                    </label>
                  </div>
                </div>
              )}

              {step === 2 && selectedPO && (
                <div className="space-y-4">
                  <div className="grid gap-3 border border-line bg-canvas-tint p-4 text-sm sm:grid-cols-2">
                    <div>
                      <span className="block text-xs text-ink-muted">Item</span>
                      <span className="font-semibold text-ink">{selectedPO.itemDescription}</span>
                    </div>
                    <div>
                      <span className="block text-xs text-ink-muted">Approved PO quantity</span>
                      <span className="font-semibold text-ink tabular-nums">
                        {selectedPO.poQty} units
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-ink-muted">Previously received</span>
                      <span className="font-semibold text-ink tabular-nums">
                        {selectedPO.rrQtyReceived} units
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-ink-muted">Remaining allowed</span>
                      <span className="font-semibold text-brand-blue tabular-nums">
                        {maxAllowed} units
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5 text-xs font-semibold text-ink">
                      <span>Quantity received</span>
                      <input
                        data-step-focus
                        type="number"
                        min="1"
                        max={maxAllowed > 0 ? maxAllowed : 1}
                        value={receivedQty}
                        onChange={(event) => {
                          setReceivedQty(Number(event.target.value));
                          setHardBlockError(null);
                        }}
                        aria-describedby={hardBlockError ? 'receiving-report-error' : undefined}
                        aria-invalid={hardBlockError ? true : undefined}
                        className="w-full rounded-[3px] border border-line-control bg-canvas px-3 py-2 text-sm font-semibold text-ink"
                        required
                      />
                    </label>
                    <label className="space-y-1.5 text-xs font-semibold text-ink">
                      <span>Batch or lot number</span>
                      <input
                        value={batchNumber}
                        onChange={(event) => setBatchNumber(event.target.value)}
                        className="w-full rounded-[3px] border border-line-control bg-canvas px-3 py-2 text-sm text-ink"
                      />
                    </label>
                  </div>

                  <details className="rounded-[3px] border border-line bg-canvas-tint p-3.5">
                    <summary className="text-sm font-semibold text-ink">Advanced options</summary>
                    <div className="mt-3 space-y-3">
                      <label className="block space-y-1.5 text-xs font-semibold text-ink">
                        <span>Equipment serial number</span>
                        <input
                          value={serialNumber}
                          onChange={(event) => setSerialNumber(event.target.value)}
                          placeholder="Optional for equipment"
                          className="w-full rounded-[3px] border border-line-control bg-canvas px-3 py-2 text-sm text-ink"
                        />
                      </label>
                      <label className="block space-y-1.5 text-xs font-semibold text-ink">
                        <span>Internal notes</span>
                        <textarea
                          value={notes}
                          onChange={(event) => setNotes(event.target.value)}
                          rows={2}
                          className="w-full rounded-[3px] border border-line-control bg-canvas px-3 py-2 text-sm text-ink"
                        />
                      </label>
                    </div>
                  </details>
                </div>
              )}

              {step === 3 && selectedPO && (
                <div className="border border-line bg-canvas-tint p-4">
                  <p
                    data-step-focus
                    tabIndex={-1}
                    className="text-xs font-semibold text-ink-muted focus:outline-none"
                  >
                    Review goods receipt
                  </p>
                  <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-ink-muted">Purchase order</dt>
                      <dd className="font-semibold text-ink">{selectedPO.poNumber}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Reference</dt>
                      <dd className="font-semibold text-ink">{referencePreview}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Quantity</dt>
                      <dd className="font-semibold text-ink tabular-nums">
                        {receivedQty} of {selectedPO.poQty} units
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Batch or lot</dt>
                      <dd className="font-semibold text-ink">{batchNumber || 'Not provided'}</dd>
                    </div>
                  </dl>
                  {(serialNumber || notes) && (
                    <p className="mt-3 border-t border-line pt-2 text-xs text-ink-muted">
                      {[serialNumber && `Serial: ${serialNumber}`, notes].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={step === 1 ? onClose : () => goToStep(step - 1)}
                  className="lh-btn-secondary"
                >
                  {step === 1 ? (
                    'Cancel'
                  ) : (
                    <>
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Back</span>
                    </>
                  )}
                </button>
                {step < 3 ? (
                  <button key="continue" type="submit" className="lh-btn-primary">
                    <span>Continue</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    key="confirm"
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="lh-btn-primary"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Saving…' : 'Confirm goods receipt'}</span>
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </AccessibleModal>
  );
};
