'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useDialogFocusReturn } from '@/lib/useDialogFocusReturn';

const SECOND_CLICK_WINDOW_MS = 600;

interface DialogFrameProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  intro: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  role?: 'dialog' | 'alertdialog';
  children: React.ReactNode;
}

/**
 * The one frame for every dialog. Content stays mounted until the exit animation ends and is
 * then removed, so a form that is opened again starts empty.
 */
export function DialogFrame({ isOpen, onClose, title, intro, size = 'md', role = 'dialog', children }: DialogFrameProps) {
  const handleCloseAutoFocus = useDialogFocusReturn(isOpen);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          role={role}
          className={`modal-viewport modal-viewport--center modal-viewport--${size}`}
          onOpenAutoFocus={(event) => {
            // Start in the form. On touch screens that would open the keyboard over the dialog.
            if (!window.matchMedia('(pointer: fine)').matches) return;
            const field = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('input, select, textarea');
            if (!field) return;
            event.preventDefault();
            field.focus();
          }}
          onCloseAutoFocus={handleCloseAutoFocus}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="modal-panel">
            <div className="lh-dialog-head">
              <div className="min-w-0">
                <Dialog.Title className="lh-section-title">{title}</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-ink-muted">{intro}</Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="modal-close -mr-2 -mt-2 shrink-0" aria-label="Close">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const DialogBody = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-5 px-5 py-5 text-sm text-ink sm:px-7">{children}</div>
);

export const DialogFooter = ({ children }: { children: React.ReactNode }) => (
  <div className="lh-dialog-foot">{children}</div>
);

interface StepFormProps {
  steps: readonly string[];
  /** Returns what is wrong with a step, or null when it is complete. */
  validate: (step: number) => string | null;
  /** Returns false when nothing was saved. The form then stays open. */
  onSubmit: () => void | Promise<boolean | void>;
  onClose: () => void;
  submitLabel: string;
  submitDisabled?: boolean;
  children: (step: number) => React.ReactNode;
}

export function StepForm({ steps, validate, onSubmit, onClose, submitLabel, submitDisabled = false, children }: StepFormProps) {
  const [step, setStep] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const readyAtRef = useRef(0);
  const movedRef = useRef(false);
  const isLast = step === steps.length - 1;

  useEffect(() => {
    if (!movedRef.current) return;
    movedRef.current = false;
    formRef.current?.querySelector<HTMLElement>('[data-step-title]')?.focus();
  }, [step]);

  // The buttons of two steps share one place, so a second click must not count there.
  const goToStep = (next: number) => {
    readyAtRef.current = performance.now() + SECOND_CLICK_WINDOW_MS;
    movedRef.current = true;
    setHasMoved(true);
    setError(null);
    setStep(next);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving || performance.now() < readyAtRef.current) return;
    if (!isLast) {
      const problem = validate(step);
      if (problem) setError(problem);
      else goToStep(step + 1);
      return;
    }
    for (let index = 0; index < steps.length; index += 1) {
      const problem = validate(index);
      if (problem) {
        if (index !== step) goToStep(index);
        setError(problem);
        return;
      }
    }
    setError(null);
    setIsSaving(true);
    try {
      const saved = await onSubmit();
      if (saved !== false) onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} onChange={() => setError(null)} noValidate>
      <DialogBody>
        {steps.length > 1 && (
          <ol className="lh-steps">
            {steps.map((label, index) => (
              <li key={label} data-state={index === step ? 'current' : index < step ? 'done' : 'next'} aria-current={index === step ? 'step' : undefined}>
                <span className="max-sm:sr-only">{index + 1}. </span>
                <span className={index === step ? undefined : 'max-sm:sr-only'}>{label}</span>
              </li>
            ))}
          </ol>
        )}
        {error && (
          <p role="alert" className="border border-problem bg-problem-tint px-4 py-3 font-semibold text-problem">
            {error}
          </p>
        )}
        {steps.length > 1 && (
          <h3 data-step-title tabIndex={-1} className="sr-only">
            {`Step ${step + 1} of ${steps.length}: ${steps[step]}`}
          </h3>
        )}
        <div key={step} className="lh-step space-y-5" data-moved={hasMoved}>{children(step)}</div>
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" disabled={isSaving} onClick={step === 0 ? onClose : () => goToStep(step - 1)}>
          {step === 0 ? 'Cancel' : 'Back'}
        </button>
        <button type="submit" className="lh-btn-primary" disabled={isSaving || (isLast && submitDisabled)} aria-busy={isSaving}>
          {isLast ? (isSaving ? 'Saving…' : submitLabel) : 'Continue'}
        </button>
      </DialogFooter>
    </form>
  );
}
