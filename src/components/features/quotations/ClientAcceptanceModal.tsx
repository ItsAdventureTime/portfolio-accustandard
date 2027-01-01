'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field } from '@/components/common/Field';
import { quotationTotal } from '@/components/documents/PrintedDocuments';
import { formatPeso, todayIso } from '@/lib/workflow';

interface ClientAcceptanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotation: any | null;
  onConfirmAcceptance: (evidence: any) => Promise<boolean>;
}

function AcceptanceForm({ quotation, onClose, onConfirmAcceptance }: Omit<ClientAcceptanceModalProps, 'isOpen'>) {
  const [signer, setSigner] = useState(quotation.clientName ?? '');
  const [date, setDate] = useState(todayIso());
  const [clientOrder, setClientOrder] = useState('');
  const [fileName, setFileName] = useState('');
  return (
    <StepForm
      steps={['Acceptance']}
      submitLabel="Record acceptance"
      onClose={onClose}
      validate={() => {
        if (!signer.trim() || !date || !clientOrder.trim()) return 'Enter who signed, the date, and the client order number.';
        if (date > todayIso()) return 'The signing date cannot be in the future.';
        return fileName ? null : 'Choose the signed quotation file.';
      }}
      onSubmit={() =>
        onConfirmAcceptance({ quotationId: quotation.id, clientApprover: signer.trim(), approvalDate: date, clientPONumber: clientOrder.trim().toUpperCase(), fileName })
      }
    >
      {() => (
        <>
          <FactList facts={[{ label: 'Client', value: quotation.clientFacility }, { label: 'Total', value: formatPeso(quotationTotal(quotation)) }]} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Signed by">
              <input className="lh-input" value={signer} onChange={(event) => setSigner(event.target.value)} />
            </Field>
            <Field label="Date signed">
              <input type="date" max={todayIso()} className="lh-input" value={date} onChange={(event) => setDate(event.target.value)} />
            </Field>
            <Field label="Client order number" className="sm:col-span-2">
              <input className="lh-input" value={clientOrder} onChange={(event) => setClientOrder(event.target.value)} placeholder="CPO-2027-001" />
            </Field>
            <Field label="Signed quotation" hint="Only the file name is saved, not the file." className="sm:col-span-2">
              <input type="file" accept=".pdf,image/*" className="lh-input lh-file" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')} />
            </Field>
          </div>
        </>
      )}
    </StepForm>
  );
}

export const ClientAcceptanceModal: React.FC<ClientAcceptanceModalProps> = ({ isOpen, quotation, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title={`Record acceptance of ${quotation?.qrn ?? 'quotation'}`} intro="Keep the proof that the client agreed. The order can be delivered afterwards.">
    {quotation && <AcceptanceForm quotation={quotation} {...props} />}
  </DialogFrame>
);
