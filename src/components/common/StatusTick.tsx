import React from 'react';

export type TickState = 'agreed' | 'pending' | 'not_required' | 'rejected';

interface StatusTickProps {
  state: TickState;
  className?: string;
}

const LABELS: Record<TickState, string> = {
  agreed: 'Agreed',
  pending: 'Pending',
  not_required: 'Not required',
  rejected: 'Rejected',
};

/**
 * Signature audit tick mark. Agreed and pending read as distinct glyphs from
 * shape alone; not-required prints a text label instead of a tick. Color is
 * never the only carrier of state.
 */
export const StatusTick: React.FC<StatusTickProps> = ({ state, className = '' }) => {
  if (state === 'not_required') {
    return (
      <span
        className={`tick tick--not-required ${className}`.trim()}
        title={LABELS.not_required}
      >
        Not required
      </span>
    );
  }

  const glyph = state === 'agreed' ? '✓' : state === 'pending' ? '○' : '✕';
  return (
    <span
      className={`tick tick--${state} ${className}`.trim()}
      title={LABELS[state]}
      aria-label={LABELS[state]}
      role="img"
    >
      <span aria-hidden="true">{glyph}</span>
    </span>
  );
};
