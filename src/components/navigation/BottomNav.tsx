'use client';

import React from 'react';
import { Home, Package, ScanLine, FileText, FileCheck, Menu } from 'lucide-react';
import { canAccessView, getViewHref, getViewTitle, type AppView } from '@/lib/navigation';
import { canUseOperation, type Role } from '@/lib/permissions';

interface BottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenScanner: () => void;
  onOpenMobileDrawer: () => void;
  viewAsRole: Role;
  pathname: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  onSelectView,
  onOpenScanner,
  onOpenMobileDrawer,
  viewAsRole,
  pathname,
}) => {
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
  };

  const showDashboard = canAccessView(viewAsRole, 'overview');
  const showInventory = canAccessView(viewAsRole, 'inventory');
  const showScanner = canUseOperation(viewAsRole, 'scanner');
  const showQuotes = canAccessView(viewAsRole, 'quotations');
  const showSoa = !showQuotes && canAccessView(viewAsRole, 'soa');

  // Screens without a place in this bar open from More, so More carries the marker for them.
  const isInMore = !(
    activeView === 'overview' ||
    activeView === 'inventory' ||
    (showQuotes && activeView === 'quotations') ||
    (showSoa && activeView === 'soa')
  );

  const itemCount =
    Number(showDashboard) +
    Number(showInventory) +
    Number(showScanner) +
    Number(showQuotes || showSoa) +
    1;

  const baseItemClass =
    'flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 text-xs leading-[14px] transition-colors';
  const activeClass =
    'text-brand-blue font-bold [&>svg]:bg-selected';
  const inactiveClass = 'text-ink-muted font-normal hover:text-ink';

  return (
    <nav
      aria-label="Mobile navigation"
      style={{ gridTemplateColumns: `repeat(${itemCount}, minmax(0, 1fr))` }}
      className="no-print fixed bottom-0 left-0 right-0 z-[var(--z-bottom-nav)] grid border-t border-line bg-canvas pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
    >
      {showDashboard && (
        <a
          href={getViewHref('overview', pathname)}
          onClick={(event) => handleLinkClick(event, 'overview')}
          aria-current={activeView === 'overview' ? 'page' : undefined}
          className={`${baseItemClass} ${activeView === 'overview' ? activeClass : inactiveClass}`}
        >
          <Home className="h-7 w-12 rounded-full px-3 py-0.5" aria-hidden="true" />
          <span>Dashboard</span>
        </a>
      )}

      {showInventory && (
        <a
          href={getViewHref('inventory', pathname)}
          onClick={(event) => handleLinkClick(event, 'inventory')}
          aria-current={activeView === 'inventory' ? 'page' : undefined}
          className={`${baseItemClass} ${activeView === 'inventory' ? activeClass : inactiveClass}`}
        >
          <Package className="h-7 w-12 rounded-full px-3 py-0.5" aria-hidden="true" />
          <span>Stock</span>
        </a>
      )}

      {showScanner && (
        <button
          type="button"
          onClick={onOpenScanner}
          className={`${baseItemClass} ${inactiveClass}`}
        >
          <ScanLine className="h-7 w-12 rounded-full px-3 py-0.5" aria-hidden="true" />
          <span>Scan</span>
        </button>
      )}

      {showQuotes && (
        <a
          href={getViewHref('quotations', pathname)}
          onClick={(event) => handleLinkClick(event, 'quotations')}
          aria-current={activeView === 'quotations' ? 'page' : undefined}
          className={`${baseItemClass} ${activeView === 'quotations' ? activeClass : inactiveClass}`}
        >
          <FileText className="h-7 w-12 rounded-full px-3 py-0.5" aria-hidden="true" />
          <span>Quotes</span>
        </a>
      )}

      {showSoa && (
        <a
          href={getViewHref('soa', pathname)}
          onClick={(event) => handleLinkClick(event, 'soa')}
          aria-current={activeView === 'soa' ? 'page' : undefined}
          className={`${baseItemClass} ${activeView === 'soa' ? activeClass : inactiveClass}`}
        >
          <FileCheck className="h-7 w-12 rounded-full px-3 py-0.5" aria-hidden="true" />
          <span>Statements</span>
        </a>
      )}

      <button
        type="button"
        onClick={onOpenMobileDrawer}
        aria-label={isInMore ? `More screens and tools. You are on ${getViewTitle(activeView)}.` : 'More screens and tools'}
        className={`${baseItemClass} ${isInMore ? activeClass : inactiveClass}`}
      >
        <Menu className="h-7 w-12 rounded-full px-3 py-0.5" aria-hidden="true" />
        <span>More</span>
      </button>
    </nav>
  );
};
