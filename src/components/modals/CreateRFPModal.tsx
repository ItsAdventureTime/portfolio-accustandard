'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field, PesoInput } from '@/components/common/Field';
import { GL_ACCOUNTS } from '@/lib/demoData';
import { formatDate, formatPeso, nextDocumentNumber, todayIso } from '@/lib/workflow';

interface CreateRFPModalProps {
  isOpen: boolean;
  onClose: () => void;
  rfpList: any[];
  onSubmitRFP: (newRFP: any) => Promise<boolean>;
}

// The approval record names the person who asks for the payment.
const REQUESTERS = ['Liezl Dimaculangan', 'Jocelyn Pangan'];

function PaymentRequestForm({ onClose, rfpList, onSubmitRFP }: Omit<CreateRFPModalProps, 'isOpen'>) {
  const [payee, setPayee] = useState('');
  const [account, setAccount] = useState(GL_ACCOUNTS[0]);
  const [purpose, setPurpose] = useState('');
  const [amount, setAmount] = useState(0);
  const [requestedBy, setRequestedBy] = useState(REQUESTERS[0]);
  const [rfpNo] = useState(() => nextDocumentNumber('RFP', rfpList.map((rfp) => rfp.rfpNo)));

  return (
    <StepForm
      steps={['Details', 'Check']}
      submitLabel="Submit for approval"
      onClose={onClose}
      validate={(step) =>
        step > 0 || (payee.trim() && purpose.trim() && amount > 0) ? null : 'Enter the payee, the purpose, and an amount above zero.'
      }
      onSubmit={() =>
        onSubmitRFP({
          rfpNo,
          payee: payee.trim(),
          glAccount: account,
          description: purpose.trim(),
          amount,
          requestedBy,
          status: 'PENDING_GM',
        })
      }
    >
      {(step) =>
        step === 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Payee" className="sm:col-span-2">
              <input className="lh-input" value={payee} onChange={(event) => setPayee(event.target.value)} placeholder="Who gets the payment" />
            </Field>
            <Field label="Purpose" className="sm:col-span-2">
              <input className="lh-input" value={purpose} onChange={(event) => setPurpose(event.target.value)} placeholder="What the payment is for" />
            </Field>
            <Field label="Expense account">
              <select className="lh-input" value={account} onChange={(event) => setAccount(event.target.value)}>
                {GL_ACCOUNTS.map((name) => <option key={name}>{name}</option>)}
              </select>
            </Field>
            <Field label="Requested by">
              <select className="lh-input" value={requestedBy} onChange={(event) => setRequestedBy(event.target.value)}>
                {REQUESTERS.map((name) => <option key={name}>{name}</option>)}
              </select>
            </Field>
            <Field label="Amount">
              <PesoInput value={amount} onChange={setAmount} />
            </Field>
          </div>
        ) : (
          <FactList
            facts={[
              { label: 'Payment request', value: rfpNo },
              { label: 'Date', value: formatDate(todayIso()) },
              { label: 'Payee', value: payee },
              { label: 'Amount', value: formatPeso(amount) },
              { label: 'Purpose', value: purpose },
              { label: 'Expense account', value: account },
              { label: 'Requested by', value: requestedBy },
            ]}
          />
        )
      }
    </StepForm>
  );
}

export const CreateRFPModal: React.FC<CreateRFPModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="New payment request" intro="Ask for approval to pay a vendor or a bill.">
    <PaymentRequestForm {...props} />
  </DialogFrame>
);
