'use client';

import React, { useState } from 'react';
import { DialogBody, DialogFooter, DialogFrame } from '@/components/common/DialogFrame';
import { Field } from '@/components/common/Field';
import { checkStockFile, IMPORT_COLUMNS, type ImportCheck } from '@/lib/importCheck';

interface StartupImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  knownSkus: readonly string[];
}

const MAX_SHOWN = 20;

function ImportCheckForm({ onClose, knownSkus }: Omit<StartupImportModalProps, 'isOpen'>) {
  const [check, setCheck] = useState<ImportCheck | null>(null);
  const [fileName, setFileName] = useState('');

  const readFile = async (file: File | undefined) => {
    setCheck(null);
    setFileName(file?.name ?? '');
    if (!file) return;
    setCheck(checkStockFile(await file.text(), knownSkus));
  };

  return (
    <>
      <DialogBody>
        <Field label="Opening stock file (CSV)" hint={`The first row must name these columns: ${IMPORT_COLUMNS.join(', ')}.`}>
          <input type="file" accept=".csv,text/csv" className="lh-input lh-file" onChange={(event) => void readFile(event.target.files?.[0])} />
        </Field>
        {check && (
          <div role="status" className="space-y-3">
            <p className={`font-semibold ${check.problems.length > 0 ? 'text-problem' : 'text-done'}`}>
              {check.problems.length > 0
                ? `${fileName}: ${check.problems.length} ${check.problems.length === 1 ? 'problem' : 'problems'} in ${check.rowCount} ${check.rowCount === 1 ? 'row' : 'rows'}.`
                : `${fileName}: all ${check.rowCount} ${check.rowCount === 1 ? 'row is' : 'rows are'} correct.`}
            </p>
            {check.problems.length > 0 && (
              <ul className="max-h-64 divide-y divide-line overflow-y-auto rounded-md border border-line">
                {check.problems.slice(0, MAX_SHOWN).map((problem) => (
                  <li key={`${problem.row}-${problem.text}`} className="px-4 py-2.5">{problem.row > 0 ? `Row ${problem.row}: ${problem.text}` : problem.text}</li>
                ))}
                {check.problems.length > MAX_SHOWN && <li className="px-4 py-2.5 text-ink-muted">{`And ${check.problems.length - MAX_SHOWN} more.`}</li>}
              </ul>
            )}
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button>
      </DialogFooter>
    </>
  );
}

export const StartupImportModal: React.FC<StartupImportModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="Check an import file" intro="Find mistakes in an opening stock file before it is loaded. The file stays on your device and nothing is imported." size="lg">
    <ImportCheckForm {...props} />
  </DialogFrame>
);
