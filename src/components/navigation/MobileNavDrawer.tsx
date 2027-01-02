'use client';

import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useDialogFocusReturn } from '@/lib/useDialogFocusReturn';
import {
  X,
  Search,
  Camera,
  Smartphone,
  Download,
  Upload,
  Database,
  QrCode,
  ChevronDown,
  Plus,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import {
  getNavigationGroups,
  getViewHref,
  type AppView,
} from '@/lib/navigation';
import {
  canUseOperation,
  normalizeRole,
  ROLE_OPTIONS,
  type PurchaseOrderRecord,
  type Role,
  type RoleScopedDashboardData,
} from '@/lib/permissions';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  viewAsRole: Role;
  onChangeRole: (role: Role) => void;
  onOpenScanner: () => void;
  onOpenCommandPalette: () => void;
  onOpenPWAInstall: () => void;
  onOpenExport: () => void;
  onOpenStartupImport: () => void;
  onOpenQBOQueue: () => void;
  onOpenProductManager: () => void;
  onOpenCreateNew: () => void;
  onOpenReset: () => void;
  roleScopedData: RoleScopedDashboardData;
  purchaseOrders: readonly PurchaseOrderRecord[];
  pathname: string;
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose,
  activeView,
  onSelectView,
  viewAsRole,
  onChangeRole,
  onOpenScanner,
  onOpenCommandPalette,
  onOpenPWAInstall,
  onOpenExport,
  onOpenStartupImport,
  onOpenQBOQueue,
  onOpenProductManager,
  onOpenCreateNew,
  onOpenReset,
  roleScopedData,
  purchaseOrders,
  pathname,
}) => {
  const handleCloseAutoFocus = useDialogFocusReturn(isOpen);
  const canOpenAdmin = canUseOperation(viewAsRole, 'admin');
  const groups = getNavigationGroups(viewAsRole, roleScopedData, purchaseOrders);

  const operationItems: Array<{
    id: string;
    label: string;
    icon: React.ElementType;
    visible: boolean;
    onSelect: () => void;
    count?: number;
  }> = [
    { id: 'create-new', label: 'Create new', icon: Plus, visible: canUseOperation(viewAsRole, 'create'), onSelect: onOpenCreateNew },
    { id: 'export', label: 'Export report', icon: Download, visible: canUseOperation(viewAsRole, 'export'), onSelect: onOpenExport },
    { id: 'startup-import', label: 'Check an import file', icon: Upload, visible: canUseOperation(viewAsRole, 'import') && canOpenAdmin, onSelect: onOpenStartupImport },
    { id: 'qbo-queue', label: 'QuickBooks export list', icon: Database, visible: canUseOperation(viewAsRole, 'qbo'), onSelect: onOpenQBOQueue, count: roleScopedData.queuedQboItems.length },
    { id: 'barcode-manager', label: 'Barcode list', icon: QrCode, visible: canUseOperation(viewAsRole, 'barcode'), onSelect: onOpenProductManager },
    { id: 'barcode-scanner', label: 'Scan barcode', icon: Camera, visible: canUseOperation(viewAsRole, 'scanner'), onSelect: onOpenScanner },
    { id: 'install-app', label: 'Install app', icon: Smartphone, visible: canUseOperation(viewAsRole, 'pwa'), onSelect: onOpenPWAInstall },
    { id: 'reset', label: 'Reset sample data', icon: RotateCcw, visible: true, onSelect: onOpenReset },
  ].filter((item) => item.visible);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, view: AppView) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onSelectView(view);
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className="modal-viewport modal-viewport--sheet modal-viewport--md"
          onCloseAutoFocus={handleCloseAutoFocus}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
          <Dialog.Description className="sr-only">
            Choose a workspace screen, switch demo role, or open a tool.
          </Dialog.Description>
          <div className="modal-panel">
            <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-3">
              <AccustandardLogo size="sm" />
              <Dialog.Close asChild>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="modal-close"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-line bg-canvas-tint px-4 py-3 text-sm">
              <label htmlFor="drawer-role-select" className="font-medium text-ink">
                Demo role
              </label>
              <select
                id="drawer-role-select"
                value={viewAsRole}
                onChange={(event) => onChangeRole(normalizeRole(event.target.value))}
                className="rounded-[3px] border border-line-control bg-canvas px-2.5 py-1 text-sm font-medium text-ink"
              >
                {ROLE_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div className="border-b border-line bg-canvas px-4 py-3 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCommandPalette();
                }}
                className="lh-btn-secondary w-full justify-start text-ink-muted font-normal"
              >
                <Search className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <span>Search documents, products, clients</span>
              </button>

              {operationItems.length > 0 && (
                <details className="rounded-[3px] border border-line-control bg-canvas">
                  <summary className="flex min-h-[44px] items-center justify-between px-3 py-1.5 text-sm font-semibold text-ink">
                    <span className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                      More tools
                    </span>
                    <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  </summary>
                  <div className="grid gap-1.5 border-t border-line p-2 sm:grid-cols-2">
                    {operationItems.map(({ id, label, icon: Icon, onSelect, count }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelect();
                        }}
                        className="flex min-h-[44px] w-full items-center gap-2 rounded-[3px] px-2.5 py-1.5 text-left text-sm font-medium text-ink hover:bg-canvas-tint"
                      >
                        <Icon className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                        <span>{label}</span>
                        {id === 'qbo-queue' && count ? (
                          <span className="ml-auto text-xs font-semibold text-ink-muted tabular-nums">
                            {count}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                </details>
              )}
            </div>

            <nav aria-label="Drawer navigation" className="flex-1 overflow-y-auto bg-canvas-tint px-3 py-4">
              {groups.map((group) => (
                <div key={group.group ?? 'top'} className="mb-3 last:mb-0">
                  {group.group && (
                    <p className="px-3 py-1 text-xs leading-4 text-ink-muted">{group.group}</p>
                  )}
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const isActive = activeView === item.view;
                      return (
                        <li key={item.view}>
                          <a
                            href={getViewHref(item.view, pathname)}
                            onClick={(event) => handleLinkClick(event, item.view)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`lh-nav-link flex min-h-[44px] items-center gap-2.5 rounded-[3px] px-3 text-sm leading-5 ${
                              isActive
                                ? 'bg-brand-navy font-semibold text-white'
                                : 'font-medium text-[#2a3152] hover:bg-selected/70'
                            }`}
                          >
                            <span>{item.label}</span>
                            {item.count !== null && (
                              <>
                                {item.spokenCount && <span className="sr-only">, {item.spokenCount}</span>}
                                <span
                                  aria-hidden="true"
                                  className={`ml-auto font-semibold tabular-nums ${
                                    isActive ? 'text-white' : 'text-ink-muted'
                                  }`}
                                >
                                  {item.count}
                                </span>
                              </>
                            )}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
