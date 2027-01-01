'use client';

import React, { useState, useEffect, useMemo } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useDialogFocusReturn } from '@/lib/useDialogFocusReturn';
import { Search, X, ArrowRight } from 'lucide-react';
import { getVisibleNavItems, type AppView } from '@/lib/navigation';
import type { PurchaseOrderRecord, Role, RoleScopedDashboardData } from '@/lib/permissions';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  onSelectView: (view: AppView) => void;
  viewAsRole: Role;
  roleScopedData: RoleScopedDashboardData;
  purchaseOrders: readonly PurchaseOrderRecord[];
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onOpen,
  onSelectView,
  viewAsRole,
  roleScopedData,
  purchaseOrders,
}) => {
  const handleCloseAutoFocus = useDialogFocusReturn(isOpen);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const visibleItems = useMemo(
    () => getVisibleNavItems(viewAsRole, roleScopedData, purchaseOrders),
    [purchaseOrders, roleScopedData, viewAsRole],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visibleItems;
    return visibleItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.group ?? '').toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q)),
    );
  }, [query, visibleItems]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (isOpen) onClose();
        else onOpen();
        return;
      }
      if (!isOpen || filtered.length === 0) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((current) => {
          const delta = event.key === 'ArrowDown' ? 1 : -1;
          return (current + delta + filtered.length) % filtered.length;
        });
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        const selected = filtered[activeIndex];
        if (selected) {
          onSelectView(selected.view);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filtered, isOpen, onClose, onOpen, onSelectView]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  if (!isOpen) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className="modal-viewport modal-viewport--center modal-viewport--sm px-4 pt-20 sm:px-6"
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <Dialog.Title className="sr-only">Quick navigation search</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search and jump to an AccuStandard screen permitted for your role.
          </Dialog.Description>
          <div className="modal-panel modal-command-palette">
            <div className="flex items-center gap-3 border-b border-line bg-canvas-tint p-3.5">
              <Search className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search screens (e.g. Purchase orders, Receiving, Inventory)..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
                autoFocus
                aria-label="Search screens"
              />
              <kbd className="hidden rounded-[3px] border border-line-control bg-canvas px-2 py-0.5 text-xs font-semibold text-ink-muted sm:inline-block">
                Esc
              </kbd>
              <Dialog.Close asChild>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="modal-close"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <div className="max-h-80 space-y-1 overflow-y-auto p-2 text-sm">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-ink-muted">
                  No permitted screen matches &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isFocused = idx === activeIndex;
                  return (
                    <button
                      key={item.view}
                      type="button"
                      onClick={() => {
                        onSelectView(item.view);
                        onClose();
                      }}
                      className={`flex min-h-[40px] w-full items-center justify-between rounded-[3px] px-3 py-2 text-left transition-colors ${
                        isFocused ? 'bg-selected text-brand-navy' : 'text-ink hover:bg-canvas-tint'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block font-semibold">{item.label}</span>
                        {item.group && (
                          <span className="block text-xs text-ink-muted">{item.group}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-ink-muted">
                        {item.count !== null && (
                          <span className="font-semibold text-brand-blue tabular-nums">{item.count}</span>
                        )}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-canvas-tint px-4 py-2.5 text-xs text-ink-muted">
              <span>Use ↑ ↓ to move</span>
              <span>Press Enter to open</span>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
