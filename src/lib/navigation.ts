import {
  canUseOperation,
  getAllowedTabs,
  normalizeRole,
  type PurchaseOrderRecord,
  type Role,
  type RoleScopedDashboardData,
} from '@/lib/permissions';

export type AppView =
  | 'overview'
  | 'quotations'
  | 'inventory'
  | 'purchasing'
  | 'receiving'
  | 'soa'
  | 'rfp'
  | 'admin';

export type NavGroupName = 'Sales' | 'Stock' | 'Purchasing' | 'Finance' | 'Control' | null;

export interface NavItemDefinition {
  view: AppView;
  viewParam: string | null;
  group: NavGroupName;
  label: string;
  permissionTab: 'overview' | 'quotations' | 'inventory' | 'purchasing' | 'soa' | 'rfp' | 'admin';
  keywords: readonly string[];
  getCount: (data: RoleScopedDashboardData, purchaseOrders: readonly PurchaseOrderRecord[]) => number | null;
  getSpokenCount: (count: number) => string | null;
}

export interface ResolvedNavItem {
  view: AppView;
  viewParam: string | null;
  group: NavGroupName;
  label: string;
  permissionTab: NavItemDefinition['permissionTab'];
  keywords: readonly string[];
  count: number | null;
  spokenCount: string | null;
}

export interface ResolvedNavGroup {
  group: NavGroupName;
  items: ResolvedNavItem[];
}

const RECEIVABLE_PO_STATUSES = new Set([
  'APPROVED',
  'PENDING_RECEIVING',
  'AWAITING_RECEIVING',
  'PARTIALLY_RECEIVED',
]);

export function isPurchaseOrderReceivable(po: PurchaseOrderRecord): boolean {
  const status = String(po.status || '').toUpperCase();
  const ordered = Number(po.poQty || 0);
  const received = Number(po.rrQtyReceived || 0);
  return RECEIVABLE_PO_STATUSES.has(status) && ordered > 0 && received < ordered;
}

export function selectReceivablePurchaseOrders<T extends PurchaseOrderRecord>(
  purchaseOrders: readonly T[],
): T[] {
  return purchaseOrders.filter(isPurchaseOrderReceivable);
}

export const NAV_ITEMS: readonly NavItemDefinition[] = [
  {
    view: 'overview',
    viewParam: null,
    group: null,
    label: 'Dashboard',
    permissionTab: 'overview',
    keywords: ['overview', 'approvals', 'home', 'tasks'],
    getCount: (data) => data.pendingApprovals.length,
    getSpokenCount: (n) => `${n} ${n === 1 ? 'document' : 'documents'} for your approval`,
  },
  {
    view: 'quotations',
    viewParam: 'quotations',
    group: 'Sales',
    label: 'RFQs and quotations',
    permissionTab: 'quotations',
    keywords: ['rfq', 'quote', 'quotation', 'sales', 'roi', 'client'],
    getCount: (data) => data.activeRfqs.length + data.waitingQuotes.length,
    getSpokenCount: (n) => `${n} ${n === 1 ? 'request or quotation' : 'requests and quotations'} to follow up`,
  },
  {
    view: 'inventory',
    viewParam: 'inventory',
    group: 'Stock',
    label: 'Inventory',
    permissionTab: 'inventory',
    keywords: ['stock', 'sku', 'warehouse', 'lots', 'expiry', 'fefo'],
    getCount: (data) => data.criticalStock.length,
    getSpokenCount: (n) => `${n} low-stock ${n === 1 ? 'item' : 'items'}`,
  },
  {
    view: 'purchasing',
    viewParam: 'purchasing',
    group: 'Purchasing',
    label: 'Purchase orders',
    permissionTab: 'purchasing',
    keywords: ['po', 'procurement', 'vendor', 'invoice', 'three-way match'],
    getCount: (data) => data.pendingPOApprovals.length,
    getSpokenCount: (n) => `${n} purchase ${n === 1 ? 'order' : 'orders'} for your approval`,
  },
  {
    view: 'receiving',
    viewParam: 'receiving',
    group: 'Purchasing',
    label: 'Receiving',
    permissionTab: 'purchasing',
    keywords: ['delivery', 'deliveries', 'rr', 'goods receipt', 'receiving report'],
    getCount: (_data, purchaseOrders) => selectReceivablePurchaseOrders(purchaseOrders).length,
    getSpokenCount: (n) => `${n} purchase ${n === 1 ? 'order' : 'orders'} ready to receive`,
  },
  {
    view: 'soa',
    viewParam: 'soa',
    group: 'Finance',
    label: 'Statements',
    permissionTab: 'soa',
    keywords: ['soa', 'statement of account', 'receivables', 'invoices', 'collections'],
    getCount: (data) => data.openReceivables.length,
    getSpokenCount: (n) => `${n} open ${n === 1 ? 'receivable' : 'receivables'}`,
  },
  {
    view: 'rfp',
    viewParam: 'rfp',
    group: 'Finance',
    label: 'Payment requests',
    permissionTab: 'rfp',
    keywords: ['rfp', 'request for payment', 'disbursement', 'vouchers'],
    getCount: (data) => data.pendingRfpApprovals.length,
    getSpokenCount: (n) => `${n} payment ${n === 1 ? 'request' : 'requests'} for your approval`,
  },
  {
    view: 'admin',
    viewParam: 'admin',
    group: 'Control',
    label: 'Users and audit log',
    permissionTab: 'admin',
    keywords: ['admin', 'users', 'roles', 'audit', 'logs', 'reset'],
    getCount: () => null,
    getSpokenCount: () => null,
  },
];

export function canAccessView(role: Role | string, view: AppView): boolean {
  const normalized = normalizeRole(role);
  const item = NAV_ITEMS.find((entry) => entry.view === view);
  if (!item) return false;
  const allowed = getAllowedTabs(normalized);
  if (!allowed.includes(item.permissionTab)) return false;
  if (item.permissionTab === 'admin' && !canUseOperation(normalized, 'admin')) return false;
  return true;
}

export function resolveViewFromParam(param: string | null): AppView | null {
  if (!param) return 'overview';
  const match = NAV_ITEMS.find((entry) => entry.viewParam === param || (entry.view === 'overview' && param === 'overview'));
  return match ? match.view : null;
}

export function getFirstAllowedView(role: Role | string): AppView {
  const first = NAV_ITEMS.find((entry) => canAccessView(role, entry.view));
  return first ? first.view : 'overview';
}

/** Filters that a screen reads from the address, such as `{ q: 'PO-2026-1198' }`. */
export type ViewFilters = Record<string, string>;

export function getViewHref(view: AppView, pathname = '/', filters: ViewFilters = {}): string {
  const item = NAV_ITEMS.find((entry) => entry.view === view);
  const params = new URLSearchParams({ ...(item?.viewParam ? { view: item.viewParam } : {}), ...filters });
  return params.size > 0 ? `${pathname || '/'}?${params}` : pathname || '/';
}

/** The filters that show one record on its screen. */
export function findFilters(view: AppView, number: string): ViewFilters {
  if (view === 'quotations' && number.startsWith('RFQ')) return { tab: 'rfqs', q: number };
  // Statements start with the open invoices, and this one may be paid.
  if (view === 'soa') return { status: 'all', q: number };
  return { q: number };
}

export function getViewTitle(view: AppView): string {
  const item = NAV_ITEMS.find((entry) => entry.view === view);
  return item ? item.label : 'Dashboard';
}

export function getVisibleNavItems(
  role: Role | string,
  roleScopedData: RoleScopedDashboardData,
  purchaseOrders: readonly PurchaseOrderRecord[],
): ResolvedNavItem[] {
  return NAV_ITEMS.filter((item) => canAccessView(role, item.view)).map((item) => {
    const rawCount = item.getCount(roleScopedData, purchaseOrders);
    const count = rawCount && rawCount > 0 ? rawCount : null;
    return {
      view: item.view,
      viewParam: item.viewParam,
      group: item.group,
      label: item.label,
      permissionTab: item.permissionTab,
      keywords: item.keywords,
      count,
      spokenCount: count !== null ? item.getSpokenCount(count) : null,
    };
  });
}

export function getNavigationGroups(
  role: Role | string,
  roleScopedData: RoleScopedDashboardData,
  purchaseOrders: readonly PurchaseOrderRecord[],
): ResolvedNavGroup[] {
  const visible = getVisibleNavItems(role, roleScopedData, purchaseOrders);
  const groups: ResolvedNavGroup[] = [];
  for (const item of visible) {
    const existing = groups.find((entry) => entry.group === item.group);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.push({ group: item.group, items: [item] });
    }
  }
  return groups.filter((entry) => entry.items.length > 0);
}

/** The screen names a role sees in the menu. */
export const getAllowedNavLabels = (role: string): string[] => {
  const tabs = getAllowedTabs(role);
  return NAV_ITEMS.filter((item) => tabs.includes(item.permissionTab)).map((item) => item.label);
};
