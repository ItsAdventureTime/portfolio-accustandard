import { Check, X } from 'lucide-react';
import { getNextApprovalStage, type ApprovalRecord, type ApprovalStage } from '@/lib/permissions';
import { describeApprovalStageCell, isApprovalRejected } from '@/lib/workflow';

interface ApprovalPathProps {
  approval: ApprovalRecord;
  viewAsRole: string;
}

interface Step {
  name: string;
  text: string;
  state: 'done' | 'current' | 'next' | 'skipped' | 'rejected';
}

/** Marketing reviews quotations. Accounting reviews everything else. */
const getStages = (approval: ApprovalRecord): ReadonlyArray<readonly [stage: ApprovalStage, name: string]> => [
  ['reviewer', approval.type === 'Sales Quotation' ? 'Marketing' : 'Accounting'],
  ['gm', 'General Manager'],
  ['board', 'Board'],
];

function describeStep(stage: ApprovalStage, name: string, approval: ApprovalRecord, role: string): Step {
  const { kind, text } = describeApprovalStageCell(stage, approval, role);
  if (kind === 'approved') return { name, text, state: 'done' };
  if (kind === 'rejected') return { name, text, state: 'rejected' };
  if (kind === 'not_needed') return { name, text, state: 'skipped' };
  if (getNextApprovalStage(approval) === stage) return { name, text, state: 'current' };
  if (isApprovalRejected(approval)) return { name, text: 'Not reached', state: 'skipped' };
  return { name, text: kind === 'after' ? text : 'Not yet', state: 'next' };
}

/** The steps of one approval in order: who prepared it, who decided, and whose turn it is. */
export function ApprovalPath({ approval, viewAsRole }: ApprovalPathProps) {
  const steps: Step[] = [
    { name: 'Prepared', text: String(approval.maker ?? 'Not recorded'), state: 'done' },
    ...getStages(approval).map(([stage, name]) => describeStep(stage, name, approval, viewAsRole)),
  ];

  return (
    <div className="lh-path-box">
      <ol className="lh-path">
        {steps.map(({ name, text, state }) => (
          <li key={name} data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="lh-path-dot" aria-hidden="true">
              {state === 'done' && <Check className="h-3 w-3" strokeWidth={3.5} />}
              {state === 'rejected' && <X className="h-3 w-3" strokeWidth={3.5} />}
            </span>
            <strong>{name}</strong> {text}
          </li>
        ))}
      </ol>
    </div>
  );
}
