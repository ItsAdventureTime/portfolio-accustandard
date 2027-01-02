'use client';

import React from 'react';
import {
  Barcode,
  ChevronDown,
  Database,
  Download,
  Menu,
  Plus,
  RotateCcw,
  ScanLine,
  Search,
  Smartphone,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import {
  canUseOperation,
  normalizeRole,
  ROLE_OPTIONS,
  type Role,
} from '@/lib/permissions';

interface HeaderProps {
  viewAsRole: Role;
  connectionState: 'loading' | 'live' | 'offline';
  onChangeRole: (role: Role) => void;
  onOpenCommandPalette: () => void;
  onOpenCreateNew: () => void;
  onOpenScanner: () => void;
  onOpenPWAInstall: () => void;
  onOpenMobileDrawer: () => void;
  onOpenExport: () => void;
  onOpenStartupImport: () => void;
  onOpenQBOQueue: () => void;
  onOpenProductManager: () => void;
  onOpenReset: () => void;
  qboQueueCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  viewAsRole,
  connectionState,
  onChangeRole,
  onOpenCommandPalette,
  onOpenCreateNew,
  onOpenScanner,
  onOpenPWAInstall,
  onOpenMobileDrawer,
  onOpenExport,
  onOpenStartupImport,
  onOpenQBOQueue,
  onOpenProductManager,
  onOpenReset,
  qboQueueCount,
}) => {
  const [isToolsOpen, setIsToolsOpen] = React.useState(false);
  const toolsButtonRef = React.useRef<HTMLButtonElement>(null);
  const toolsMenuRef = React.useRef<HTMLDivElement>(null);
  const menuItemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const canOpenAdmin = canUseOperation(viewAsRole, 'admin');
  const operationsMenuId = 'operations-menu';
  const operationsButtonId = 'operations-menu-button';

  const operationItems: Array<{
    id: string;
    label: string;
    visible: boolean;
    icon: LucideIcon;
    onSelect: () => void;
  }> = [
    { id: 'create-new', label: 'Create new', visible: canUseOperation(viewAsRole, 'create'), icon: Plus, onSelect: onOpenCreateNew },
    { id: 'export-report', label: 'Export report', visible: canUseOperation(viewAsRole, 'export'), icon: Download, onSelect: onOpenExport },
    { id: 'startup-import', label: 'Check an import file', visible: canUseOperation(viewAsRole, 'import') && canOpenAdmin, icon: Upload, onSelect: onOpenStartupImport },
    { id: 'qbo-sync', label: 'QuickBooks export list', visible: canUseOperation(viewAsRole, 'qbo'), icon: Database, onSelect: onOpenQBOQueue },
    { id: 'barcode-manager', label: 'Barcode list', visible: canUseOperation(viewAsRole, 'barcode'), icon: Barcode, onSelect: onOpenProductManager },
    { id: 'barcode-scanner', label: 'Scan barcode', visible: canUseOperation(viewAsRole, 'scanner'), icon: ScanLine, onSelect: onOpenScanner },
    { id: 'install-app', label: 'Install app', visible: canUseOperation(viewAsRole, 'pwa'), icon: Smartphone, onSelect: onOpenPWAInstall },
    { id: 'reset', label: 'Reset sample data', visible: true, icon: RotateCcw, onSelect: onOpenReset },
  ].filter((item) => item.visible);

  const closeToolsMenu = React.useCallback((restoreFocus = true) => {
    setIsToolsOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => toolsButtonRef.current?.focus());
  }, []);

  const focusMenuItem = (index: number) => {
    const nextIndex = (index + operationItems.length) % operationItems.length;
    menuItemRefs.current[nextIndex]?.focus();
  };

  const openToolsMenu = (index = 0) => {
    if (!operationItems.length) return;
    setIsToolsOpen(true);
    window.requestAnimationFrame(() => menuItemRefs.current[index]?.focus());
  };

  React.useEffect(() => {
    if (!isToolsOpen) return undefined;

    const handleOutsidePointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!toolsMenuRef.current?.contains(target) && !toolsButtonRef.current?.contains(target)) {
        closeToolsMenu(false);
      }
    };
    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeToolsMenu();
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointer);
    document.addEventListener('keydown', handleDocumentKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer);
      document.removeEventListener('keydown', handleDocumentKeyDown);
    };
  }, [closeToolsMenu, isToolsOpen]);

  const handleMenuButtonKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape' && isToolsOpen) {
      event.preventDefault();
      closeToolsMenu();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isToolsOpen) closeToolsMenu();
      else openToolsMenu(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (isToolsOpen) closeToolsMenu();
      else openToolsMenu(operationItems.length - 1);
    }
  };

  const handleMenuItemKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusMenuItem(index + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItem(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusMenuItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusMenuItem(operationItems.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeToolsMenu();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  const connectionText =
    connectionState === 'loading'
      ? 'connecting'
      : connectionState === 'live'
        ? 'live data'
        : 'sample data';

  return (
    <header
      role="banner"
      className="letterhead-header no-print w-full pt-[env(safe-area-inset-top,0px)]"
    >
      <div className="flex min-h-[68px] w-full min-w-0 items-center gap-2 px-4 pb-3 pt-2.5 sm:gap-3 lg:min-h-[86px] lg:gap-4 lg:px-7 lg:pb-2.5 lg:pt-0">
        <div className="flex shrink-0 items-center gap-2">
          {/* Phones open the same menu from More in the bottom bar. */}
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            className="hidden min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[3px] border border-transparent text-ink hover:bg-canvas-tint sm:inline-flex lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <AccustandardLogo size="md" className="[&>svg]:w-[150px] sm:[&>svg]:w-[172px] lg:[&>svg]:w-[256px]" />
        </div>

        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="ml-5 hidden h-[38px] w-[360px] max-w-[34vw] items-center gap-2 rounded-[3px] border border-line-control bg-canvas px-3 text-left text-sm text-ink-muted hover:border-brand-navy hover:text-ink lg:flex"
          aria-label="Search documents, products, clients"
        >
          <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate">Search documents, products, clients</span>
        </button>

        <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[3px] border border-transparent text-ink-muted hover:bg-canvas-tint hover:text-ink lg:hidden"
            aria-label="Search documents, products, clients"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {operationItems.length > 0 && (
            <div className="relative hidden lg:block">
              <button
                ref={toolsButtonRef}
                type="button"
                id={operationsButtonId}
                onClick={() => {
                  if (isToolsOpen) closeToolsMenu();
                  else openToolsMenu();
                }}
                onKeyDown={handleMenuButtonKeyDown}
                aria-expanded={isToolsOpen}
                aria-haspopup="menu"
                aria-controls={operationsMenuId}
                className="lh-btn-secondary"
              >
                More tools
              </button>
              <div
                id={operationsMenuId}
                ref={toolsMenuRef}
                role="menu"
                data-open={isToolsOpen}
                inert={!isToolsOpen}
                aria-labelledby={operationsButtonId}
                className="lh-menu-surface absolute right-0 top-[calc(100%+0.5rem)] z-40 w-64 p-1.5"
              >
                {operationItems.map(({ id, label, icon: Icon, onSelect }, index) => (
                  <button
                    key={id}
                    ref={(element) => {
                      menuItemRefs.current[index] = element;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={index === 0 ? 0 : -1}
                    onClick={() => {
                      onSelect();
                      closeToolsMenu();
                    }}
                    onKeyDown={(event) => handleMenuItemKeyDown(event, index)}
                    className="flex min-h-[36px] w-full items-center gap-2.5 rounded-[3px] px-3 py-1.5 text-left text-sm font-medium text-ink hover:bg-canvas-tint"
                  >
                    <Icon className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                    <span>{label}</span>
                    {id === 'qbo-sync' && qboQueueCount > 0 && (
                      <span className="ml-auto text-xs font-semibold text-ink-muted tabular-nums">
                        {qboQueueCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="min-w-0 text-right">
            <div className="relative flex min-w-0 items-center justify-end">
              <select
                aria-label="Demo role"
                value={viewAsRole}
                onChange={(event) => onChangeRole(normalizeRole(event.target.value))}
                className="min-h-[36px] min-w-0 max-w-[155px] max-md:min-h-[44px] cursor-pointer appearance-none truncate rounded-[3px] bg-transparent py-0.5 pl-0 pr-5 sm:pl-1.5 sm:pr-6 text-right text-sm font-semibold text-ink hover:bg-canvas-tint sm:max-w-[190px] sm:text-[15px]"
              >
                {ROLE_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value} className="bg-canvas text-ink">
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-0 h-4 sm:right-1 w-4 text-ink-muted"
              />
            </div>
            <p className="truncate text-[13px] leading-4 text-ink-muted first-letter:uppercase">
              <span className="hidden sm:inline">Demo role, </span>
              <span>{connectionText}</span>
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
