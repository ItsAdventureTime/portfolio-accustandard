'use client';

import React, { useEffect, useState } from 'react';
import { X, Smartphone, Share, PlusSquare, Download, CheckCircle2, Monitor, Camera, ShieldCheck } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Detect if running inside standalone PWA mode
    if (typeof window !== 'undefined') {
      const isStandaloneApp =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      setIsStandalone(isStandaloneApp);

      // Detect iOS
      const ua = window.navigator.userAgent;
      const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
      setIsIOS(iosDevice);
    }

    // Capture Chrome/Android native beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleNativeInstall = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted PWA installation');
        }
        setDeferredPrompt(null);
        onClose();
      });
    }
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Install AccuStandard mobile app"
      description="Use full-screen app mode and instant camera barcode scanning."
      size="lg"
      contentClassName="text-ink"
    >
      <div className="modal-panel space-y-6 p-6 text-sm font-semibold sm:p-8">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-rule pb-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-ledger-deep text-paper rounded-sm">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold uppercase tracking-wider text-ink">
                Install Accustandard Mobile App (PWA)
              </h3>
              <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">Use full-screen app mode &amp; instant camera barcode scanning</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close app installation guide" title="Close" className="modal-close cursor-pointer">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Standalone Active Banner */}
        {isStandalone ? (
          <div className="p-4 bg-ledger-soft border border-ledger-rule rounded-sm text-ledger-deep text-xs sm:text-sm flex items-center gap-3 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-ledger-deep shrink-0" />
            <span>App Mode Active: You are currently running Accustandard ERP in full PWA standalone mode.</span>
          </div>
        ) : null}

        {/* Native install button (Chrome / Android) */}
        {deferredPrompt && (
          <button
            onClick={handleNativeInstall}
            className="w-full py-3.5 px-6 bg-ledger-deep hover:bg-ledger text-paper font-semibold rounded-sm flex items-center justify-center gap-2.5 transition-all text-xs sm:text-sm cursor-pointer"
          >
            <Download className="w-5 h-5 text-oxblood" />
            <span>Install app on device</span>
          </button>
        )}

        {/* 2-Column Side-by-Side Platform Instructions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          {/* Android & Desktop Guide */}
          <div className="space-y-3 bg-paper-2 p-5 rounded-sm border border-rule/90 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="font-semibold text-ink block text-xs uppercase tracking-wider text-ledger-deep flex items-center gap-2 border-b border-rule pb-2">
                <Monitor className="w-4 h-4 text-ledger-deep" />
                Android &amp; Desktop Guide:
              </span>
              <div className="space-y-3 text-ink font-semibold">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 bg-ledger-deep text-paper rounded-sm flex items-center justify-center font-semibold text-xs shrink-0">1</span>
                  <p className="text-xs sm:text-sm pt-0.5">In Chrome or Edge, click the <strong>Install Icon</strong> <Download className="w-4 h-4 inline text-ledger-deep mx-0.5" /> in the browser address bar (top right).</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 bg-ledger-deep text-paper rounded-sm flex items-center justify-center font-semibold text-xs shrink-0">2</span>
                  <p className="text-xs sm:text-sm pt-0.5">On Android Chrome, open browser menu <strong>(&#8942;)</strong> &#10132; select <strong>&quot;Install app&quot;</strong> or <strong>&quot;Add to Home screen&quot;</strong>.</p>
                </div>
              </div>
            </div>
          </div>

          {/* iPhone / iPad Safari Guide */}
          <div className="space-y-3 bg-paper-2 p-5 rounded-sm border border-rule/90 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="font-semibold text-ink block text-xs uppercase tracking-wider text-ledger-deep flex items-center gap-2 border-b border-rule pb-2">
                <Smartphone className="w-4 h-4 text-ledger-deep" />
                iPhone / iPad (Safari Guide):
              </span>
              <div className="space-y-3 text-ink font-semibold">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 bg-ledger-deep text-paper rounded-sm flex items-center justify-center font-semibold text-xs shrink-0">1</span>
                  <p className="text-xs sm:text-sm pt-0.5">Tap the <strong>Share button</strong> <Share className="w-4 h-4 inline text-ledger-deep mx-0.5" /> in your Safari bottom navigation bar.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 bg-ledger-deep text-paper rounded-sm flex items-center justify-center font-semibold text-xs shrink-0">2</span>
                  <p className="text-xs sm:text-sm pt-0.5">Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong> <PlusSquare className="w-4 h-4 inline text-ledger-deep mx-0.5" />.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barcode Scanner & PWA Benefits Card */}
        <div className="p-5 bg-ledger-soft/90 border border-ledger-rule/90 rounded-sm space-y-2 text-ledger-deep">
          <span className="font-semibold block text-xs sm:text-sm flex items-center gap-2 text-ledger-deep uppercase tracking-wider">
            <ShieldCheck className="w-5 h-5 text-ledger-deep shrink-0" />
            Why Install Accustandard as a PWA?
          </span>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-ledger-deep font-bold">
            <li className="flex items-center gap-1.5 bg-paper p-2.5 rounded-sm border border-ledger-rule/80">
              <CheckCircle2 className="w-4 h-4 text-ledger-deep shrink-0" />
              <span>Full-Screen Workspace (No Clutter)</span>
            </li>
            <li className="flex items-center gap-1.5 bg-paper p-2.5 rounded-sm border border-ledger-rule/80">
              <Camera className="w-4 h-4 text-ledger-deep shrink-0" />
              <span>Remembered Camera Barcode Scanner</span>
            </li>
            <li className="flex items-center gap-1.5 bg-paper p-2.5 rounded-sm border border-ledger-rule/80">
              <CheckCircle2 className="w-4 h-4 text-ledger-deep shrink-0" />
              <span>Fast Offline Cache &amp; Low-Latency</span>
            </li>
          </ul>
        </div>

        {/* Footer */}
        <div className="pt-4 flex justify-end border-t border-rule">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-ink hover:bg-ink-2 text-paper font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer"
          >
            Got It &bull; Close Guide
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
