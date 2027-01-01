'use client';

import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search, X, Layers, Package, FileText, FileCheck, Building2, CreditCard, UserCheck, ArrowRight } from 'lucide-react';

interface CommandItem {
  id: string;
  title: string;
  category: 'Overview' | 'Inventory' | 'Sales' | 'Purchasing' | 'Admin';
  tabKey: 'overview' | 'inventory' | 'quotations' | 'soa' | 'purchasing' | 'rfp' | 'admin';
  icon: React.ReactNode;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  onSelectTab: (tabKey: any) => void;
}

const COMMANDS: CommandItem[] = [
  { id: 'c1', title: 'Executive Overview & Approvals', category: 'Overview', tabKey: 'overview', icon: <Layers className="w-4 h-4 text-ledger" /> },
  { id: 'c2', title: 'Multi-Location Inventory (North Hub & Central Depot)', category: 'Inventory', tabKey: 'inventory', icon: <Package className="w-4 h-4 text-ledger-deep" /> },
  { id: 'c3', title: 'Sales Quotation Generator', category: 'Sales', tabKey: 'quotations', icon: <FileText className="w-4 h-4 text-oxblood-deep" /> },
  { id: 'c4', title: 'Statement of Account (SOA)', category: 'Sales', tabKey: 'soa', icon: <FileCheck className="w-4 h-4 text-ledger" /> },
  { id: 'c5', title: 'Purchasing & 3-Way Match', category: 'Purchasing', tabKey: 'purchasing', icon: <Building2 className="w-4 h-4 text-ledger" /> },
  { id: 'c6', title: 'Request for Payment (RFP)', category: 'Purchasing', tabKey: 'rfp', icon: <CreditCard className="w-4 h-4 text-oxblood-deep" /> },
  { id: 'c7', title: 'System Audit Log Stream', category: 'Admin', tabKey: 'admin', icon: <UserCheck className="w-4 h-4 text-ink-2" /> },
];

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onOpen,
  onSelectTab,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = COMMANDS.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  // Listen for Cmd/Ctrl+K, Escape, and the advertised command navigation keys.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onOpen();
        return;
      }
      if (!isOpen || filtered.length === 0) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((current) => {
          const delta = e.key === 'ArrowDown' ? 1 : -1;
          return (current + delta + filtered.length) % filtered.length;
        });
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filtered[activeIndex];
        if (selected) {
          onSelectTab(selected.tabKey);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filtered, isOpen, onClose, onOpen, onSelectTab]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal-viewport modal-viewport--center modal-viewport--sm px-4 pt-20 sm:px-6">
          <Dialog.Title className="sr-only">Command palette quick search</Dialog.Title>
          <Dialog.Description className="sr-only">Search and jump to an AccuStandard workspace module.</Dialog.Description>
        <div className="modal-panel modal-command-palette">
        {/* Search Header Bar */}
        <div className="p-3.5 border-b border-rule flex items-center gap-3 bg-paper-2">
          <Search className="w-5 h-5 text-ink-3 shrink-0" />
          <input
            type="text"
            placeholder="Type a command or search module (e.g. Inventory, SOA, Quotation)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-ink focus:outline-none placeholder-ink-4 font-medium"
            autoFocus
            aria-label="Search modules and commands"
          />
          <kbd className="hidden sm:inline-block bg-rule text-ink-2 text-[10px] font-mono px-2 py-0.5 rounded border border-rule-strong font-bold">
            ESC
          </kbd>
          <Dialog.Close asChild>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close command palette"
              className="modal-close cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>
        </div>

        {/* Command Results */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1 text-xs">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-ink-3">
              No matching module or command found for "{query}"
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => {
                  onSelectTab(cmd.tabKey);
                  onClose();
                }}
                aria-current={filtered[activeIndex]?.id === cmd.id ? 'true' : undefined}
                className={`w-full p-2.5 rounded-sm flex items-center justify-between transition text-left group ${filtered[activeIndex]?.id === cmd.id ? 'bg-ledger-soft ring-1 ring-ledger-rule' : 'hover:bg-paper-3'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-paper-3 rounded-md border border-rule group-hover:bg-paper transition">
                    {cmd.icon}
                  </div>
                  <div>
                    <span className="font-bold text-ink block">{cmd.title}</span>
                    <span className="text-[10px] text-ink-3 font-medium uppercase tracking-wider">{cmd.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-ink-3 group-hover:text-ledger font-medium text-[11px]">
                  <span>Jump</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="p-2.5 bg-paper-3 border-t border-rule text-[11px] text-ink-3 flex justify-between items-center px-4">
          <span>Navigate: <strong className="text-ink">↑ ↓</strong> to navigate</span>
          <span>Select: <strong className="text-ink">Enter</strong></span>
        </div>
        </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
