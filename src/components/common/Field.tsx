'use client';

import React, { useId, useState } from 'react';

type ControlProps = { id?: string; required?: boolean; 'aria-describedby'?: string };

interface FieldProps {
  label: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: React.ReactElement<ControlProps>;
}

/** A visible label, one control, and an optional hint that screen readers announce with it. */
export function Field({ label, hint, optional = false, className = '', children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-ink-muted"> (optional)</span>}
      </label>
      {React.cloneElement(children, {
        id,
        required: !optional,
        'aria-describedby': hint ? hintId : undefined,
      })}
      {hint && (
        <p id={hintId} className="mt-1.5 text-[13px] text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

interface PesoInputProps extends ControlProps {
  value: number;
  onChange: (value: number) => void;
}

const showAmount = (value: number) =>
  value ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';

/** Keeps what the person types while the field has focus, and formats it afterwards. */
export function PesoInput({ value, onChange, ...control }: PesoInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-muted">
        ₱
      </span>
      <input
        {...control}
        type="text"
        inputMode="decimal"
        placeholder="0.00"
        value={draft ?? showAmount(value)}
        onFocus={() => setDraft(showAmount(value))}
        onBlur={() => setDraft(null)}
        onChange={(event) => {
          const typed = event.target.value.replace(/[^0-9.,]/g, '');
          setDraft(typed);
          const parsed = Number.parseFloat(typed.replaceAll(',', ''));
          onChange(Number.isFinite(parsed) ? parsed : 0);
        }}
        className="lh-input pl-8 tabular-nums"
      />
    </div>
  );
}

export interface Fact {
  label: string;
  value: React.ReactNode;
}

/** Labelled facts on a tinted panel: the review step and every read-only summary. */
export function FactList({ facts }: { facts: readonly Fact[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3.5 border border-line bg-canvas-tint p-4 text-sm sm:grid-cols-2">
      {facts.map((fact) => (
        <div key={fact.label} className="min-w-0">
          <dt className="text-[13px] text-ink-muted">{fact.label}</dt>
          <dd className="mt-0.5 break-words font-semibold text-ink tabular-nums">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
