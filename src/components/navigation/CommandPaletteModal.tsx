'use client';

import React, { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search, X } from 'lucide-react';
import { useDialogFocusReturn } from '@/lib/useDialogFocusReturn';

export interface SearchEntry {
  id: string;
  title: string;
  detail: string;
  group: 'Create' | 'Screens' | 'Records';
  /** Extra words that find this entry. */
  keywords?: string;
  onSelect: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  /** "create" lists only what can be created. */
  mode: 'search' | 'create';
  entries: readonly SearchEntry[];
}

const MAX_RECORDS = 8;
const GROUPS = ['Create', 'Screens', 'Records'] as const;

function SearchPanel({ mode, entries, onClose }: Pick<CommandPaletteModalProps, 'mode' | 'entries' | 'onClose'>) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = entries.filter((entry) => {
      if (mode === 'create' && entry.group !== 'Create') return false;
      if (words.length === 0) return entry.group === (mode === 'create' ? 'Create' : 'Screens');
      const text = `${entry.title} ${entry.detail} ${entry.keywords ?? ''}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
    return GROUPS.flatMap((group) => {
      const inGroup = matches.filter((entry) => entry.group === group);
      return group === 'Records' ? inGroup.slice(0, MAX_RECORDS) : inGroup;
    });
  }, [entries, mode, query]);

  const choose = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    onClose();
    entry.onSelect();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (shown.length === 0) return;
      const next = (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length;
      setActiveIndex(next);
      document.getElementById(`search-option-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(shown[activeIndex]);
    }
  };

  const label = mode === 'create' ? 'Search what to create' : 'Search documents, products, and clients';

  return (
    <>
      <div className="flex items-center gap-3 border-b border-line bg-canvas-tint py-1.5 pl-4 pr-2 has-[input:focus-visible]:shadow-[inset_0_-2px_0_var(--color-brand-blue)]">
        <Search className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
        <input
          type="text"
          role="combobox"
          aria-expanded={shown.length > 0}
          aria-controls="search-results"
          aria-activedescendant={shown.length > 0 ? `search-option-${activeIndex}` : undefined}
          aria-label={label}
          placeholder={label}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="min-h-[44px] w-full min-w-0 bg-transparent text-base text-ink outline-none"
          autoFocus
        />
        <Dialog.Close asChild>
          <button type="button" aria-label="Close search" className="modal-close shrink-0">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </Dialog.Close>
      </div>

      <p role="status" className={shown.length > 0 ? 'sr-only' : 'px-4 py-6 text-sm text-ink'}>
        {shown.length > 0 ? `${shown.length} results` : `Nothing matches "${query}".`}
      </p>

      <div id="search-results" role="listbox" aria-label="Results" className="max-h-[min(26rem,60dvh)] overflow-y-auto overscroll-contain text-sm">
        {GROUPS.map((group) => {
          const inGroup = shown.filter((entry) => entry.group === group);
          if (inGroup.length === 0) return null;
          return (
            <div key={group} role="group" aria-label={group} className="border-b border-line p-2 last:border-b-0">
              <p aria-hidden="true" className="px-3 pb-1 pt-1.5 text-[13px] text-ink-muted">{group}</p>
              {inGroup.map((entry) => {
                const index = shown.indexOf(entry);
                const isActive = index === activeIndex;
                return (
                  <button
                    key={entry.id}
                    id={`search-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    tabIndex={-1}
                    onClick={() => choose(entry)}
                    onPointerMove={() => setActiveIndex(index)}
                    className={`flex min-h-[44px] w-full items-baseline justify-between gap-4 rounded-[3px] px-3 py-2.5 text-left ${
                      isActive ? 'bg-selected text-brand-navy' : 'text-ink'
                    }`}
                  >
                    <span className="shrink-0 font-semibold">{entry.title}</span>
                    <span className="truncate text-ink-muted">{entry.detail}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({ isOpen, onClose, onOpen, mode, entries }) => {
  const handleCloseAutoFocus = useDialogFocusReturn(isOpen);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (isOpen) onClose();
      else onOpen();
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [isOpen, onClose, onOpen]);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className="modal-viewport modal-viewport--top modal-viewport--md"
          onCloseAutoFocus={handleCloseAutoFocus}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <Dialog.Title className="sr-only">{mode === 'create' ? 'Create new' : 'Search'}</Dialog.Title>
          <Dialog.Description className="sr-only">Type to search, use the arrow keys to move, and press Enter to open.</Dialog.Description>
          <div className="modal-panel">
            <SearchPanel mode={mode} entries={entries} onClose={onClose} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
