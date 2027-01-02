'use client';

import React, { useState } from 'react';
import { ApprovalPath } from '@/components/common/ApprovalPath';
import type { Fact } from '@/components/common/Field';
import { BillDrawing, ProductDrawing } from '@/components/illustrations/ProductDrawing';
import type { ApprovalRecord, ApprovalStage, Role } from '@/lib/permissions';
import { formatPeso, getApproveActionLabel } from '@/lib/workflow';

export interface PendingApproval {
  id: string;
  qrn: string;
  type: string;
  amount: number;
  submittedDate: string;
  submittedTs: number;
  counterparty: string;
  subject: string;
  /** The product on the document. Payment requests have none. */
  sku?: string;
  facts: readonly Fact[];
  nextStage: ApprovalStage;
  approval: ApprovalRecord;
}

interface ApprovalListProps {
  rows: readonly PendingApproval[];
  viewAsRole: Role;
  busyId: string | null;
  canReject: (row: PendingApproval) => boolean;
  onApprove: (row: PendingApproval, trigger: HTMLElement) => void;
  onReject: (row: PendingApproval) => void;
}

/** Documents that wait for this person. The decision buttons show only next to the facts of an open document. */
export function ApprovalList({ rows, viewAsRole, busyId, canReject, onApprove, onReject }: ApprovalListProps) {
  // Undefined until the first choice. A decided document stays the choice, so no other one opens under the pointer.
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const openId = choice === undefined ? rows[0]?.id : choice;

  return (
    <ul className="lh-approvals" aria-label="Documents waiting for your approval">
      {rows.map((row) => {
        const isOpen = row.id === openId;
        const isBusy = row.id === busyId;
        return (
          <li key={row.id} data-open={isOpen}>
            <div className="lh-approval-row">
              <span className="lh-picture">{row.type === 'Request for Payment' ? <BillDrawing /> : <ProductDrawing sku={row.sku} />}</span>
              <div className="min-w-0 text-sm leading-5">
                <h2 className="text-base leading-6 text-brand-blue">{row.qrn}</h2>
                <p className="text-ink">{row.counterparty}</p>
                <p className="text-ink-muted">{row.subject}</p>
              </div>
              <ApprovalPath approval={row.approval} viewAsRole={viewAsRole} />
              <p className="whitespace-nowrap text-lg font-bold">{formatPeso(row.amount)}</p>
              <button
                type="button"
                data-record-focus={row.id}
                aria-expanded={isOpen}
                aria-controls={isOpen ? `approval-${row.id}` : undefined}
                aria-label={`${isOpen ? 'Close' : 'Review'} ${row.qrn}`}
                onClick={() => setChoice(isOpen ? null : row.id)}
                className="lh-btn-secondary"
              >
                {isOpen ? 'Close' : 'Review'}
              </button>
            </div>
            {isOpen && (
              <div id={`approval-${row.id}`} className="lh-record-detail" data-moved={choice !== undefined}>
                <dl>
                  {row.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="lh-decision" onClickCapture={() => setChoice(row.id)}>
                  {canReject(row) && (
                    <button type="button" disabled={isBusy} onClick={() => onReject(row)} className="lh-btn-secondary">
                      Reject
                    </button>
                  )}
                  <button type="button" disabled={isBusy} onClick={(event) => onApprove(row, event.currentTarget)} className="lh-btn-primary">
                    {isBusy ? 'Saving…' : getApproveActionLabel(row.type)}
                  </button>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
