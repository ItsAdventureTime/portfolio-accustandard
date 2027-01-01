'use client';

import React from 'react';
import {
  getNavigationGroups,
  getViewHref,
  type AppView,
} from '@/lib/navigation';
import type { PurchaseOrderRecord, Role, RoleScopedDashboardData } from '@/lib/permissions';

interface SideNavProps {
  activeView: AppView;
  viewAsRole: Role;
  roleScopedData: RoleScopedDashboardData;
  purchaseOrders: readonly PurchaseOrderRecord[];
  pathname: string;
  onSelectView: (view: AppView) => void;
}

export const SideNav: React.FC<SideNavProps> = ({
  activeView,
  viewAsRole,
  roleScopedData,
  purchaseOrders,
  pathname,
  onSelectView,
}) => {
  const groups = getNavigationGroups(viewAsRole, roleScopedData, purchaseOrders);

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

  return (
    <aside
      aria-label="Sidebar"
      className="no-print hidden w-[216px] shrink-0 bg-canvas-tint lg:block"
    >
      <nav
        aria-label="Primary navigation"
        className="sticky top-[var(--header-height)] max-h-[calc(100dvh-var(--header-height))] overflow-y-auto px-3 py-5"
      >
        {groups.map((group) => (
          <div key={group.group ?? 'top'} className="mb-3 last:mb-0">
            {group.group && (
              <p className="px-3 py-1 text-xs leading-4 font-normal text-ink-muted">
                {group.group}
              </p>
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
                      className={`lh-nav-link flex min-h-[36px] items-center gap-2.5 rounded-[3px] px-3 text-sm leading-5 transition-colors ${
                        isActive
                          ? 'bg-brand-navy font-semibold text-white'
                          : 'font-medium text-[#2a3152] hover:bg-selected/70 hover:text-brand-navy'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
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
    </aside>
  );
};
