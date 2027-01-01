'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, CheckCircle2, RefreshCw, AlertCircle, Barcode, Play, Scan, Sparkles } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
  onOpenProductManager?: () => void;
  title?: string;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
  onOpenProductManager,
  title = 'Mobile Barcode & QR Reader',
}) => {
  const [manualSku, setManualSku] = useState('');
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanningActive, setIsScanningActive] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const playBeepSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtxClass();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);

      setTimeout(() => {
        audioCtx.close().catch(() => {});
      }, 200);
    } catch {
      // Audio fallback
    }
  };

  const executeScanAction = (scannedSku: string) => {
    playBeepSound();
    setLastScanned(scannedSku);
    onScan(scannedSku);
    onClose();
  };

  const startCameraStream = () => {
    setCameraError(null);
    const element = document.getElementById('reader');
    if (!element) return;

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('reader');
      }

      const qrCode = html5QrCodeRef.current;
      const config = { fps: 15, qrbox: { width: 260, height: 170 } };

      const onScanSuccess = (decodedText: string) => {
        executeScanAction(decodedText);
      };

      const onScanFailure = () => {};

      qrCode
        .start({ facingMode: 'environment' }, config, onScanSuccess, onScanFailure)
        .then(() => {
          setIsScanningActive(true);
        })
        .catch(() => {
          qrCode
            .start({ facingMode: 'user' }, config, onScanSuccess, onScanFailure)
            .then(() => {
              setIsScanningActive(true);
            })
            .catch(() => {
              setIsScanningActive(false);
              setCameraError('Camera stream unavailable. Upload a barcode image or use a test preset below.');
            });
        });
    } catch (e: any) {
      setCameraError('Camera setup failed. Upload a barcode image or use a test preset below.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('reader');
      }
      const qrCode = html5QrCodeRef.current;
      const decodedText = await qrCode.scanFile(file, true);
      executeScanAction(decodedText);
    } catch (err) {
      setCameraError('Could not decode the barcode. Use a clear, well-lit image.');
    } finally {
      e.target.value = '';
    }
  };

  const stopCameraStream = () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      html5QrCodeRef.current
        .stop()
        .then(() => {
          setIsScanningActive(false);
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      startCameraStream();
    }, 200);

    return () => {
      clearTimeout(timer);
      stopCameraStream();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualSku.trim()) {
      executeScanAction(manualSku.trim().toUpperCase());
      setManualSku('');
    }
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description="Scan a barcode with the camera or enter a SKU manually."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel gap-6 p-6 text-ink sm:p-8">
        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Modal Header Matching Light Design System */}
        <div className="flex justify-between items-start border-b border-rule pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-ledger-soft text-ledger-deep rounded-sm">
              <Camera className="w-6 h-6 text-ledger-deep" />
            </div>
            <div>
              <h2 id="barcodeScannerTitle" className="text-sm font-semibold text-ink">
                {title}
              </h2>
              <p className="text-xs text-ink-3 font-medium">Mobile camera scanner and SKU lookup</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="modal-close shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Controls Bar */}
        <div className="flex justify-between items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 bg-paper-3 hover:bg-rule text-ink font-medium rounded-sm text-xs flex items-center gap-1.5 border border-rule-strong transition min-h-[44px]"
          >
            <Camera className="w-4 h-4 text-ledger-deep" />
            <span>Upload / Snap Photo</span>
          </button>

          {onOpenProductManager && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProductManager();
              }}
              className="px-3.5 py-2 bg-ledger-deep hover:bg-ledger text-paper font-medium rounded-sm text-xs flex items-center gap-1.5 transition min-h-[44px]"
            >
              <Barcode className="w-4 h-4 text-paper" />
              <span>Manage SKUs</span>
            </button>
          )}
        </div>

        {/* Viewfinder Camera Frame */}
        <div className="relative bg-ink rounded-sm overflow-hidden min-h-[240px] flex items-center justify-center border-2 border-rule-strong" aria-describedby={cameraError ? 'barcode-scanner-error' : undefined}>
          <div id="reader" className="w-full h-full min-h-[240px]"></div>

          {/* Laser Line Overlay */}
          {!cameraError && (
            <div className="pointer-events-none absolute inset-0 border-[28px] border-ink/40 flex items-center justify-center">
              <div className="w-52 h-32 border-2 border-dashed border-ledger/90 rounded-sm relative flex items-center justify-center">
                <div className="w-full h-0.5 bg-ledger" />
              </div>
            </div>
          )}

          {cameraError && (
            <div id="barcode-scanner-error" role="alert" aria-live="assertive" aria-atomic="true" className="absolute inset-0 bg-ink/95 p-4 flex flex-col items-center justify-center text-center space-y-3 text-paper">
              <AlertCircle className="w-8 h-8 text-paper" />
              <p className="text-xs text-paper font-medium px-2">{cameraError}</p>
              <button
                type="button"
                onClick={startCameraStream}
                className="px-4 py-2 bg-ledger hover:bg-ledger text-paper text-xs font-bold rounded-sm flex items-center gap-1.5 transition"
              >
                <Play className="w-4 h-4" />
                <span>Retry Camera Stream</span>
              </button>
            </div>
          )}

          {lastScanned && (
            <div className="absolute bottom-3 left-3 right-3 bg-paper border border-ledger text-ink px-3 py-2 rounded-sm text-xs font-mono flex items-center justify-between z-10">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-ledger-deep shrink-0" />
                Scanned: <strong className="text-ink">{lastScanned}</strong>
              </span>
              <button
                type="button"
                onClick={() => setLastScanned(null)}
                aria-label="Clear last scanned barcode"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center text-ink-3 hover:text-ink"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile test barcode presets */}
        <div className="bg-paper-2 p-3.5 rounded-sm border border-rule space-y-2">
          <span className="text-[11px] text-ledger-deep font-semibold uppercase tracking-wider block flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-ledger-deep" />
            <span>Mobile test barcodes:</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => executeScanAction('ACC-CULT-101')}
              className="py-2 px-2 bg-paper hover:bg-ledger-soft text-ledger-deep border border-ledger-rule rounded-sm font-mono font-semibold text-[11px] text-center transition cursor-pointer min-h-[44px] flex items-center justify-center"
            >
              ACC-CULT-101
            </button>
            <button
              type="button"
              onClick={() => executeScanAction('ACC-CHEM-204')}
              className="py-2 px-2 bg-paper hover:bg-ledger-soft text-ledger-deep border border-ledger-rule rounded-sm font-mono font-semibold text-[11px] text-center transition cursor-pointer min-h-[44px] flex items-center justify-center"
            >
              ACC-CHEM-204
            </button>
            <button
              type="button"
              onClick={() => executeScanAction('ACC-HEMA-309')}
              className="py-2 px-2 bg-paper hover:bg-ledger-soft text-ledger-deep border border-ledger-rule rounded-sm font-mono font-semibold text-[11px] text-center transition cursor-pointer min-h-[44px] flex items-center justify-center"
            >
              ACC-HEMA-309
            </button>
          </div>
        </div>

        {/* Manual SKU Input Fallback */}
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Type SKU or Barcode..."
            value={manualSku}
            onChange={(e) => setManualSku(e.target.value)}
            aria-describedby={cameraError ? 'barcode-scanner-error' : undefined}
            className="flex-1 bg-paper-2 border border-rule-strong text-ink font-bold rounded-sm px-4 py-2.5 text-xs focus:outline-none focus:border-ledger-deep focus:ring-2 focus:ring-ledger/20"
          />
          <button
            type="submit"
            className="bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs px-4 py-2.5 rounded-sm transition min-h-[44px]"
          >
            Scan SKU
          </button>
        </form>
      </div>
    </AccessibleModal>
  );
};
