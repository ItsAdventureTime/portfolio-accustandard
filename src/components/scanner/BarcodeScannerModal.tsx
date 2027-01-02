'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { DialogBody, DialogFooter, DialogFrame } from '@/components/common/DialogFrame';
import { Field } from '@/components/common/Field';

const READER_ID = 'reader';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Returns what went wrong, or null when the product was found. */
  onScan: (code: string) => string | null;
}

function Scanner({ onClose, onScan }: Omit<BarcodeScannerModalProps, 'isOpen'>) {
  const [message, setMessage] = useState<string | null>(null);
  const [camera, setCamera] = useState<'starting' | 'on' | 'off'>('starting');
  const [code, setCode] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const report = useCallback((scanned: string) => setMessage(onScanRef.current(scanned)), []);

  const startCamera = useCallback(async () => {
    setCamera('starting');
    setMessage(null);
    const scanner = scannerRef.current ?? new Html5Qrcode(READER_ID);
    scannerRef.current = scanner;
    const settings = { fps: 10, qrbox: { width: 240, height: 150 } };
    for (const facingMode of ['environment', 'user']) {
      try {
        await scanner.start({ facingMode }, settings, report, () => {});
        setCamera('on');
        return;
      } catch {
        // Try the other camera, then fall back to a photo or typing.
      }
    }
    setCamera('off');
  }, [report]);

  useEffect(() => {
    const timer = setTimeout(() => void startCamera(), 200);
    return () => {
      clearTimeout(timer);
      if (scannerRef.current?.isScanning) void scannerRef.current.stop().catch(() => {});
    };
  }, [startCamera]);

  const readPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const scanner = scannerRef.current ?? new Html5Qrcode(READER_ID);
      scannerRef.current = scanner;
      if (scanner.isScanning) await scanner.stop();
      setCamera('off');
      report(await scanner.scanFile(file, false));
    } catch {
      setMessage('No barcode was found in this photo. Try a sharp, well-lit photo.');
    }
  };

  return (
    <>
      <DialogBody>
        <div className="relative aspect-[4/3] max-h-[320px] w-full overflow-hidden rounded-md bg-brand-navy text-white">
          <div id={READER_ID} className="h-full w-full" />
          {camera !== 'on' && (
            <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-brand-navy px-6 text-center">
              <p>{camera === 'starting' ? 'Starting the camera…' : 'The camera is not available. Use a photo or type the code.'}</p>
              {camera === 'off' && <button type="button" className="lh-btn-secondary" onClick={() => void startCamera()}>Try the camera again</button>}
            </div>
          )}
        </div>
        {message && <p role="alert" className="border border-problem bg-problem-tint px-4 py-3 font-semibold text-problem">{message}</p>}
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.trim()) report(code.trim());
          }}
        >
          <Field label="Barcode or SKU" className="flex-1">
            <input className="lh-input" value={code} onChange={(event) => setCode(event.target.value)} placeholder="480995550101" autoComplete="off" />
          </Field>
          <button type="submit" className="lh-btn-primary min-h-[42px]">Find</button>
        </form>
        <Field label="Photo of a barcode" optional>
          <input type="file" accept="image/*" className="lh-input lh-file" onChange={(event) => void readPhoto(event)} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button>
      </DialogFooter>
    </>
  );
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title="Scan barcode" intro="Point the camera at a product barcode to see its stock.">
    <Scanner {...props} />
  </DialogFrame>
);
