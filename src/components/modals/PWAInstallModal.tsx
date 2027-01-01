'use client';

import React, { useEffect, useState } from 'react';
import { DialogBody, DialogFooter, DialogFrame } from '@/components/common/DialogFrame';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [device, setDevice] = useState<'installed' | 'apple' | 'other'>('other');

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) setDevice('installed');
    else if (/iPad|iPhone|iPod/.test(window.navigator.userAgent)) setDevice('apple');

    const keepPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', keepPrompt);
    return () => window.removeEventListener('beforeinstallprompt', keepPrompt);
  }, []);

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    onClose();
  };

  return (
    <DialogFrame isOpen={isOpen} onClose={onClose} title="Install the app" intro="Open AccuStandard from your home screen or desktop, in its own window.">
      <DialogBody>
        {device === 'installed' && <p>The app is already installed on this device.</p>}
        {device === 'apple' && (
          <ol className="list-decimal space-y-2 pl-5">
            <li>Open this page in Safari.</li>
            <li>Tap the Share button.</li>
            <li>Tap Add to Home Screen, then tap Add.</li>
          </ol>
        )}
        {device === 'other' && (
          <p>{installPrompt ? 'Your browser can install the app now.' : 'Open the menu of your browser and choose Install app or Add to Home screen. Some browsers do not offer this.'}</p>
        )}
      </DialogBody>
      <DialogFooter>
        <button type="button" className="lh-btn-secondary" onClick={onClose}>Close</button>
        {device === 'other' && installPrompt && <button type="button" className="lh-btn-primary" onClick={() => void install()}>Install app</button>}
      </DialogFooter>
    </DialogFrame>
  );
};
