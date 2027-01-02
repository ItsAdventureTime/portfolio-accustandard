import type { DemoStatus } from '@/lib/api';

interface DemoNoticeProps {
  status: DemoStatus;
  onReset: () => void;
}

/** Tells visitors that they share the records, and when the sample data comes back. */
export function DemoNotice({ status, onReset }: DemoNoticeProps) {
  const resetTime = status.resetsAt && new Date(status.resetsAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border border-line bg-canvas-tint px-4 py-2.5 text-sm text-ink">
      <p className="min-w-0 flex-1 basis-64">
        <strong className="font-semibold">Shared demo.</strong>{' '}
        {status.changed
          ? `The sample data was changed. ${resetTime ? `It resets at ${resetTime} unless someone changes it again.` : 'It stays this way until someone resets it.'}`
          : 'All records are fictional. Every visitor sees your changes, so please enter made-up details only.'}
      </p>
      {status.changed && (
        // Phones have the same action under More tools, which keeps this notice short.
        <button type="button" className="lh-btn-secondary max-sm:hidden" onClick={onReset}>Reset sample data</button>
      )}
    </div>
  );
}
