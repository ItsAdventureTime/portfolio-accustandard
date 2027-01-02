'use client';

import React from 'react';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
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
      className="lh-rail no-print hidden w-[240px] shrink-0 lg:block"
    >
      <div className="sticky top-0 flex max-h-dvh flex-col">
        <div className="lh-logo-block flex h-[var(--header-height)] shrink-0 items-center justify-center">
          <AccustandardLogo className="[&>svg]:w-[196px]" />
        </div>
        <nav
          aria-label="Primary navigation"
          className="min-h-0 overflow-y-auto px-3 py-5"
        >
          {groups.map((group) => (
            <div key={group.group ?? 'top'} className="mb-3 last:mb-0">
              {group.group && (
                <p className="lh-nav-group">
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
                        className="lh-nav-link"
                      >
                        <span className="truncate">{item.label}</span>
                        {item.count !== null && (
                          <>
                            {item.spokenCount && <span className="sr-only">, {item.spokenCount}</span>}
                            <span aria-hidden="true" className="ml-auto font-semibold tabular-nums">{item.count}</span>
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
    </aside>
  );
};
