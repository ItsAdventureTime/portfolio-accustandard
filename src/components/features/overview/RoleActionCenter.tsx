'use client';

import React from 'react';
import {
  ArrowRight,
  ClipboardCheck,
  FileSearch,
  PackageCheck,
  type LucideIcon,
} from 'lucide-react';
import { canUseOperation, type Role, type RoleScopedDashboardData } from '@/lib/permissions';

interface RoleActionCenterProps {
  viewAsRole: Role;
  roleScopedData: RoleScopedDashboardData;
  onSelectTab: (tabKey: string) => void;
  onOpenApprovals?: () => void;
  onOpenQBOQueue?: () => void;
  onOpenCreateQuotationModal?: () => void;
}

interface ActionCard {
  label: string;
  count: number;
  detail: string;
  actionLabel: string;
  tone: 'primary' | 'attention' | 'quiet';
  onOpen: () => void;
  icon: LucideIcon;
}

export const RoleActionCenter: React.FC<RoleActionCenterProps> = ({
  viewAsRole,
  roleScopedData,
  onSelectTab,
  onOpenApprovals,
  onOpenQBOQueue,
  onOpenCreateQuotationModal,
}) => {
  const {
    pendingPOApprovals,
    activeRfqs,
    waitingQuotes,
    incomingPOs,
    criticalStock,
    openReceivables,
    queuedQboItems,
  } = roleScopedData;
  const receivingAlertCount = incomingPOs.length + criticalStock.length;

  const reviewApprovals = () => {
    if (onOpenApprovals) {
      onOpenApprovals();
      return;
    }
    onSelectTab('overview');
  };

  const firstCard: ActionCard = viewAsRole === 'Sales' || viewAsRole === 'Marketing'
    ? { label: 'Active RFQs', count: activeRfqs.length, detail: 'Manage RFQs for current sourcing activity.', actionLabel: 'Manage RFQs', tone: 'primary', onOpen: () => onSelectTab('quotations'), icon: FileSearch }
    : viewAsRole === 'Warehouse'
      ? { label: 'Pending PO Receipts', count: incomingPOs.length, detail: 'Receive against approved purchase orders.', actionLabel: 'Review Receiving', tone: 'primary', onOpen: () => onSelectTab('purchasing'), icon: PackageCheck }
      : { label: 'Pending PO Approvals', count: pendingPOApprovals.length, detail: 'Purchase orders waiting for the next approval stage.', actionLabel: 'Review Approvals', tone: 'primary', onOpen: reviewApprovals, icon: ClipboardCheck };

  const secondCard: ActionCard = viewAsRole === 'Sales' || viewAsRole === 'Marketing'
    ? { label: 'Customer approvals', count: waitingQuotes.length, detail: 'Quotes awaiting customer acceptance before fulfillment.', actionLabel: 'Open Quotes', tone: 'attention', onOpen: () => onSelectTab('quotations'), icon: FileSearch }
    : viewAsRole === 'Warehouse'
      ? { label: 'Low-stock exceptions', count: criticalStock.length, detail: 'Items below the operational stock threshold.', actionLabel: 'Review Inventory', tone: 'attention', onOpen: () => onSelectTab('inventory'), icon: PackageCheck }
      : viewAsRole === 'Bookkeeper'
        ? { label: 'Open receivables', count: openReceivables.length, detail: 'Outstanding balances and collection activity to reconcile.', actionLabel: 'Open SOA', tone: 'quiet', onOpen: () => onSelectTab('soa'), icon: FileSearch }
        : { label: 'Active RFQs', count: activeRfqs.length, detail: 'Manage RFQs for current sourcing activity.', actionLabel: 'Manage RFQs', tone: 'quiet', onOpen: () => onSelectTab('quotations'), icon: FileSearch };

  const thirdCard: ActionCard = {
    label: 'Receiving Alerts',
    count: receivingAlertCount,
    detail: `${incomingPOs.length} open receipts and ${criticalStock.length} low-stock exceptions.`,
    actionLabel: 'View Alerts',
    tone: 'attention',
    onOpen: () => onSelectTab(incomingPOs.length ? 'purchasing' : criticalStock.length ? 'inventory' : 'overview'),
    icon: PackageCheck,
  };

  return (
    <section aria-labelledby="role-action-center-title">
      <div className="mb-7 flex flex-col justify-between gap-5 border-b border-rule pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 id="role-action-center-title" className="max-w-2xl text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">Your work queue</h1>
          <p className="mt-3 max-w-2xl text-base text-ink-2">Role-filtered tasks and exceptions ready for action.</p>
        </div>
        <div className="flex w-fit items-center gap-2 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-2 text-sm">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ledger-deep" aria-hidden="true">Demo</span>
          <span className="text-ink-3">Viewing as</span>
          <span className="font-medium text-ledger-deep">{viewAsRole}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.22fr)_minmax(18rem,0.78fr)]">
        {[firstCard, secondCard, thirdCard].map((card, index) => {
          const Icon = card.icon;
          return (
          <article key={card.label} data-tone={card.tone} className={`wayfinding-card action-center-card flex flex-col ${index === 0 ? 'min-h-[270px] p-7 sm:p-8 lg:row-span-2' : 'min-h-[185px] p-5 sm:p-6'}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-sm ${card.tone === 'attention' ? 'bg-oxblood-soft text-oxblood' : 'bg-ledger-soft text-board-deep'}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="max-w-[15rem] pt-1 text-xl font-semibold leading-tight tracking-[-0.02em] text-ink">{card.label}</h2>
              </div>
              <span className="shrink-0 rounded-sm border border-rule bg-paper-2 px-3 py-1 text-xl font-semibold tabular-nums text-ink-2" aria-label={`${card.count} open items`}>{card.count}</span>
            </div>
            <p className="mt-4 max-w-[30rem] text-[15px] leading-6 text-ink-3">{card.detail}</p>
            <button type="button" onClick={card.onOpen} data-tone={card.tone} className="action-center-action mt-auto inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ledger focus-visible:ring-offset-2">
              {card.actionLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          </article>
          );
        })}
      </div>

      {viewAsRole === 'Sales' && canUseOperation(viewAsRole, 'create') && onOpenCreateQuotationModal && <button type="button" onClick={onOpenCreateQuotationModal} className="mt-4 text-sm font-medium text-ledger-deep underline decoration-ledger-rule underline-offset-4 hover:text-ledger-deep">Create a new quotation</button>}
      {viewAsRole === 'Bookkeeper' && onOpenQBOQueue && queuedQboItems.length > 0 && <button type="button" onClick={onOpenQBOQueue} className="sr-only">Open QBO queue ({queuedQboItems.length})</button>}
      <span className="sr-only">{openReceivables.length} open receivables.</span>
    </section>
  );
};
