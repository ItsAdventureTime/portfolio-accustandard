'use client';

import React, { useMemo } from 'react';
import {
  EmptyList,
  FilterBar,
  FilterSelect,
  LinkButton,
  PageHeader,
  RecordTable,
  ViewSwitch,
  type RecordColumn,
} from '@/components/common/RecordTable';
import { StockShelf } from '@/components/common/StockShelf';
import { ProductDrawing } from '@/components/illustrations/ProductDrawing';
import { canAddStock, canUseOperation, getAllowedTabs, selectCriticalStock, type Role } from '@/lib/permissions';
import { describeExpiry, groupShelfProducts, NEAR_EXPIRY_DAYS, type StockNote } from '@/lib/stock';
import { useSearchText, useUrlChoice } from '@/lib/useUrlState';
import { formatCount, formatDate, formatPeso, parseDateTimestamp, type WorkflowTone } from '@/lib/workflow';

export interface ReorderRequest {
  sku: string;
  quantity: number;
  vendorName: string;
  linkedCustomerPO: string;
}

interface InventoryControlProps {
  inventoryList: any[];
  replenishmentPlannerList: any[];
  viewAsRole: Role;
  onOpenAddStock: () => void;
  onOrder: (request: ReorderRequest) => void;
  onOpenProductManager: () => void;
  onOpenScanner: () => void;
}

type View = 'stock' | 'shelf' | 'reorder';
type StockFilter = 'all' | 'low' | 'expiring';

const REORDER_STATUS: Record<string, { label: string; tone: WorkflowTone }> = {
  REORDER_RECOMMENDED: { label: 'Order now', tone: 'problem' },
  FORECAST_REVIEW: { label: 'Check forecast', tone: 'waiting' },
  PO_LINKED_READY: { label: 'Ready to order', tone: 'waiting' },
};

const SEARCH_LABEL: Record<View, string> = {
  stock: 'Search SKU, barcode, product, or lot',
  shelf: 'Search SKU or product',
  reorder: 'Search SKU, product, or vendor',
};

const shortClass = (value: unknown) => String(value ?? '').replace(/\s*\(.*\)$/, '') || 'Not recorded';

export const InventoryControl: React.FC<InventoryControlProps> = ({
  inventoryList,
  replenishmentPlannerList,
  viewAsRole,
  onOpenAddStock,
  onOrder,
  onOpenProductManager,
  onOpenScanner,
}) => {
  const [searchQuery, setSearchQuery] = useSearchText();
  const [view, setView] = useUrlChoice<View>('tab', 'stock', ['stock', 'shelf', 'reorder']);
  const [locationParam, setLocation] = useUrlChoice<string>('location', 'all');
  const [stockFilter, setStockFilter] = useUrlChoice<StockFilter>('stock', 'all', ['all', 'low', 'expiring']);

  const lots = useMemo(() => {
    const lowSkus = new Set(selectCriticalStock(inventoryList).map((item) => item.sku));
    return inventoryList.map((lot) => {
      const expiry = describeExpiry(lot.expiryDate);
      const isLow = lowSkus.has(lot.sku);
      const status: StockNote = expiry ?? (isLow ? { label: 'Low stock', tone: 'problem' } : { label: 'In stock', tone: 'done' });
      return { ...lot, isLow, isExpiring: expiry !== null, status };
    });
  }, [inventoryList]);

  const locations = [...new Set(inventoryList.map((lot) => String(lot.location)))].sort();
  const location = locations.includes(locationParam) ? locationParam : 'all';
  const query = searchQuery.trim().toLowerCase();
  const matches = (values: unknown[]) => !query || values.some((value) => String(value ?? '').toLowerCase().includes(query));

  const shownLots = lots.filter(
    (lot) =>
      (location === 'all' || lot.location === location) &&
      (stockFilter === 'all' || (stockFilter === 'low' ? lot.isLow : lot.isExpiring)) &&
      matches([lot.sku, lot.barcode, lot.description, lot.lotNumber, lot.serialNumber]),
  );
  const shelfProducts = useMemo(() => groupShelfProducts(inventoryList), [inventoryList]);
  const shownProducts = shelfProducts.filter(
    (product) => (stockFilter === 'all' || (stockFilter === 'low' ? product.isLow : product.isExpiring)) && matches([product.sku, product.description]),
  );
  const shownPlan = replenishmentPlannerList.filter((item) => matches([item.sku, item.description, item.supplier]));

  const productCount = shelfProducts.length;
  const lowCount = shelfProducts.filter((product) => product.isLow).length;
  const expiringCount = lots.filter((lot) => lot.isExpiring).length;
  const canOrder = getAllowedTabs(viewAsRole).includes('purchasing');

  const clearFilters = () => {
    setSearchQuery('');
    setLocation('all');
    setStockFilter('all');
  };

  const openLots = (sku: string) => {
    clearFilters();
    setSearchQuery(sku);
    setView('stock');
  };

  const stockColumns: RecordColumn<any>[] = [
    { key: 'sku', header: 'SKU', cell: (lot) => lot.sku, sortValue: (lot) => lot.sku },
    { key: 'description', header: 'Product', cell: (lot) => lot.description, sortValue: (lot) => lot.description },
    { key: 'location', header: 'Location', cell: (lot) => lot.location, sortValue: (lot) => lot.location, nowrap: true, from: 1440 },
    { key: 'lot', header: 'Lot', cell: (lot) => lot.lotNumber || 'Not recorded', nowrap: true, from: 1280, inCard: true },
    { key: 'expiry', header: 'Expires', cell: (lot) => formatDate(lot.expiryDate), sortValue: (lot) => parseDateTimestamp(lot.expiryDate), nowrap: true },
    { key: 'onHand', header: 'On hand', cell: (lot) => formatCount(lot.onHand), sortValue: (lot) => Number(lot.onHand), alignRight: true, from: 1536 },
    { key: 'reserved', header: 'Reserved', cell: (lot) => formatCount(lot.reserved), sortValue: (lot) => Number(lot.reserved), alignRight: true, from: 1536 },
    {
      key: 'available',
      header: 'Available',
      cell: (lot) => <span className="font-semibold">{`${formatCount(lot.available)} ${String(lot.unit ?? '').toLowerCase()}`}</span>,
      sortValue: (lot) => Number(lot.available),
      alignRight: true,
    },
  ];

  const planColumns: RecordColumn<any>[] = [
    { key: 'sku', header: 'SKU', cell: (item) => item.sku, sortValue: (item) => item.sku },
    { key: 'description', header: 'Product', cell: (item) => item.description, sortValue: (item) => item.description },
    { key: 'supplier', header: 'Vendor', cell: (item) => item.supplier, sortValue: (item) => item.supplier, from: 1440 },
    { key: 'available', header: 'Available', cell: (item) => formatCount(item.availableStock), sortValue: (item) => Number(item.availableStock), alignRight: true },
    { key: 'demand', header: 'Open demand', cell: (item) => formatCount(item.openCustomerDemand), sortValue: (item) => Number(item.openCustomerDemand), alignRight: true, from: 1280, inCard: true },
    { key: 'level', header: 'Reorder level', cell: (item) => formatCount(item.criticalLevel), sortValue: (item) => Number(item.criticalLevel), alignRight: true, from: 1440 },
    { key: 'propose', header: 'Suggested order', cell: (item) => <span className="font-semibold">{formatCount(item.proposedOrderQty)}</span>, sortValue: (item) => Number(item.proposedOrderQty), alignRight: true },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Inventory"
        summary={`${productCount} products in ${inventoryList.length} lots. ${lowCount} at or below the reorder level, ${expiringCount} ${expiringCount === 1 ? 'lot expires' : 'lots expire'} within ${NEAR_EXPIRY_DAYS} days.`}
      >
        {canUseOperation(viewAsRole, 'scanner') && (
          <button type="button" className="lh-btn-secondary" onClick={onOpenScanner}>Scan barcode</button>
        )}
        {canUseOperation(viewAsRole, 'barcode') && (
          <button type="button" className="lh-btn-secondary" onClick={onOpenProductManager}>Barcode list</button>
        )}
        {canAddStock(viewAsRole) && (
          <button type="button" className="lh-btn-primary" onClick={onOpenAddStock}>Add stock</button>
        )}
      </PageHeader>

      <ViewSwitch<View>
        label="Inventory lists"
        active={view}
        onSelect={setView}
        tabs={[
          ['stock', `Stock lots (${inventoryList.length})`],
          ['shelf', `Shelf (${productCount})`],
          ['reorder', `Reorder plan (${replenishmentPlannerList.length})`],
        ]}
      />

      <FilterBar
        searchLabel={SEARCH_LABEL[view]}
        searchText={searchQuery}
        onSearchChange={setSearchQuery}
        shown={{ stock: shownLots, shelf: shownProducts, reorder: shownPlan }[view].length}
        total={{ stock: inventoryList, shelf: shelfProducts, reorder: replenishmentPlannerList }[view].length}
        onClear={query || (view === 'stock' && location !== 'all') || (view !== 'reorder' && stockFilter !== 'all') ? clearFilters : undefined}
      >
        {view === 'stock' && (
          <FilterSelect
            label="Location"
            value={location}
            onChange={setLocation}
            options={[['all', 'All locations'], ...locations.map((name) => [name, name] as const)]}
          />
        )}
        {view !== 'reorder' && (
          <FilterSelect
            label="Stock status"
            value={stockFilter}
            onChange={(value) => setStockFilter(value as StockFilter)}
            options={[['all', 'All stock'], ['low', 'Low stock'], ['expiring', 'Expires soon']]}
          />
        )}
      </FilterBar>

      {view === 'shelf' && shownProducts.length > 0 && (
        <div className="pt-3">
          <StockShelf
            label="Products on the shelf"
            products={shownProducts}
            renderLink={(product, className, name) => (
              <button type="button" className={`${className} min-h-0 bg-transparent p-0 text-left`} onClick={() => openLots(product.sku)}>
                {name}
              </button>
            )}
          />
        </div>
      )}
      {view === 'shelf' && shownProducts.length === 0 && (
        <EmptyList text={productCount === 0 ? 'No stock is recorded yet.' : 'No products match these filters.'} onClearFilters={productCount === 0 ? undefined : clearFilters} />
      )}

      {view === 'stock' && (
        <RecordTable
          key="stock"
          caption="Stock lots by expiry date"
          picture={(lot) => <ProductDrawing sku={lot.sku} />}
          rows={shownLots}
          allRows={lots}
          rowId={(lot) => String(lot.id)}
          columns={stockColumns}
          status={(lot) => lot.status}
          initialSort={{ key: 'expiry', direction: 'asc' }}
          emptyText={inventoryList.length === 0 ? 'No stock is recorded yet.' : 'No lots match these filters.'}
          onClearFilters={inventoryList.length === 0 ? undefined : clearFilters}
          details={(lot) => [
            { label: 'Barcode', value: lot.barcode || 'Not recorded' },
            { label: 'Product class', value: shortClass(lot.itemClass) },
            { label: 'Reorder level', value: lot.reorderLevel ?? 'Not recorded' },
            { label: 'Unit cost', value: lot.wmaCost ? formatPeso(lot.wmaCost) : 'Not recorded' },
            ...(lot.serialNumber ? [{ label: 'Serial number', value: lot.serialNumber }] : []),
          ]}
        />
      )}

      {view === 'reorder' && (
        <RecordTable
          key="reorder"
          caption="Products to reorder"
          picture={(item) => <ProductDrawing sku={item.sku} />}
          rows={shownPlan}
          allRows={replenishmentPlannerList}
          rowId={(item) => String(item.id)}
          columns={planColumns}
          status={(item) => REORDER_STATUS[item.status] ?? { label: 'Check stock', tone: 'neutral' }}
          openFirst={() => canOrder}
          emptyText={replenishmentPlannerList.length === 0 ? 'Nothing needs to be reordered.' : 'No products match this search.'}
          onClearFilters={replenishmentPlannerList.length === 0 ? undefined : clearFilters}
          details={(item) => [
            { label: 'Delivery time', value: `${item.leadTimeDays} days` },
            { label: 'Product class', value: shortClass(item.itemClass) },
            { label: 'Customer order', value: item.linkedCustomerPO && item.linkedCustomerPO !== 'N/A' ? item.linkedCustomerPO : 'None linked' },
          ]}
          actions={(item) =>
            canOrder ? (
              <button
                type="button"
                className="lh-btn-primary"
                onClick={() =>
                  onOrder({
                    sku: item.sku,
                    quantity: Number(item.proposedOrderQty) || 1,
                    vendorName: item.supplier ?? '',
                    linkedCustomerPO: item.linkedCustomerPO === 'N/A' ? '' : item.linkedCustomerPO ?? '',
                  })
                }
              >
                Create purchase order
              </button>
            ) : null
          }
        />
      )}

      <p className="text-sm text-ink-muted">
        {view === 'shelf' && 'The count leaves out reserved and expired stock. Choose a product to see its lots.'}
        {view === 'reorder' && 'Suggested orders compare available stock with open customer demand and the reorder level.'}
        {view === 'stock' && (
          <>
            Ship the lot that expires first. Near-expiry means within {NEAR_EXPIRY_DAYS} days.{' '}
            {lowCount > 0 && <LinkButton onClick={() => setView('reorder')}>See what to reorder</LinkButton>}
          </>
        )}
      </p>
    </div>
  );
};
