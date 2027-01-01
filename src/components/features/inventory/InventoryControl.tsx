'use client';

import React, { useState } from 'react';
import {
  Package,
  Search,
  Plus,
  QrCode,
  Building2,
  Calendar,
  Layers,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  ArrowRight,
  TrendingUp,
  Barcode,
  Eye,
  X,
} from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { AttentionBox } from '@/components/common/AttentionBox';

interface InventoryControlProps {
  inventoryList: any[];
  replenishmentPlannerList: any[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAddStock: () => void;
  onOpenCreatePO?: () => void;
  onOpenProductManager: () => void;
  onOpenScanner: () => void;
}

export const InventoryControl: React.FC<InventoryControlProps> = ({
  inventoryList,
  replenishmentPlannerList,
  searchQuery,
  onSearchChange,
  onOpenAddStock,
  onOpenCreatePO,
  onOpenProductManager,
  onOpenScanner,
}) => {
  const [activeTab, setActiveTab] = useState<'LIVE' | 'REPLENISHMENT'>('LIVE');
  const [activeStockClass, setActiveStockClass] = useState<'ALL' | 'Class 1' | 'Class 2' | 'Class 3'>('ALL');
  const [selectedSkuModal, setSelectedSkuModal] = useState<any | null>(null);

  const getStockClass = (item: any) => {
    if (item.itemClass?.includes('Class 1')) return 'Class 1';
    if (item.itemClass?.includes('Class 2')) return 'Class 2';
    if (item.itemClass?.includes('Class 3')) return 'Class 3';
    return 'Unclassified';
  };

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const filteredInventory = inventoryList.filter((item) => {
    const searchableText = [item?.sku, item?.description, item?.lotNumber, item?.location]
      .map((value) => String(value ?? '').toLowerCase());
    return searchableText.some((value) => value.includes(normalizedSearchQuery));
  }).filter((item) => activeStockClass === 'ALL' || getStockClass(item) === activeStockClass);
  const criticalItems = inventoryList.filter((item) => Number(item.available ?? item.onHand ?? 0) < 50);
  const stockClassCards = [
    { key: 'Class 1' as const, label: 'Class 1 · Core', detail: 'Fast-moving stock', tone: 'emerald' },
    { key: 'Class 2' as const, label: 'Class 2 · Controlled', detail: 'Forecast review', tone: 'amber' },
    { key: 'Class 3' as const, label: 'Class 3 · Special', detail: 'Customer PO required', tone: 'rose' },
  ];

  return (
    <div className="space-y-6 text-ink">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-ink">
            <Package className="w-6 h-6 text-ledger-deep" />
            Inventory control
          </h2>
          <p className="mt-1 text-sm font-medium text-ink-3">
            Live stock items: <span className="font-semibold text-ink">{inventoryList.length} SKUs maintained</span> &bull; Demand-driven replenishment &amp; FEFO expiry
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={onOpenProductManager}
            className="action-quiet flex-1 sm:flex-initial text-xs sm:text-sm"
          >
            <QrCode className="w-4 h-4 text-ledger-deep" />
            <span>Manage Barcode SKUs</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddStock}
            className="action-primary flex-1 sm:flex-initial text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock Batch</span>
          </button>
          {criticalItems.length > 0 && onOpenCreatePO && (
            <button
              type="button"
              onClick={onOpenCreatePO}
              className="action-attention flex-1 sm:flex-initial text-xs sm:text-sm"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Create reorder PO ({criticalItems.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div role="tablist" aria-label="Inventory views" className="grid w-full grid-cols-1 gap-1.5 rounded-sm border border-rule-strong/70 bg-paper-3/80 p-1.5 sm:w-fit sm:grid-cols-2">
        <button
          type="button"
          role="tab"
          onClick={() => setActiveTab('LIVE')}
          aria-selected={activeTab === 'LIVE'}
          className="action-segment flex items-center justify-center gap-2 text-xs sm:text-sm"
        >
          <Package className="w-4 h-4" />
          <span>Live Inventory SKUs ({inventoryList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          onClick={() => setActiveTab('REPLENISHMENT')}
          aria-selected={activeTab === 'REPLENISHMENT'}
          className="action-segment flex items-center justify-center gap-2 text-xs sm:text-sm"
        >
          <Layers className="w-4 h-4" />
          <span>Demand Replenishment Planner ({replenishmentPlannerList.length})</span>
        </button>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'LIVE' && (
        <>
          {/* Search & Scanner Input Bar */}
          <div className="bg-paper p-4 rounded-sm border border-rule flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-ink-3 absolute left-3.5 top-3" />
              <input
                type="text"
                aria-label="Filter inventory"
                placeholder="Filter inventory by SKU, description, lot number, or warehouse location..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-paper-2 border border-rule-strong rounded-sm pl-10 pr-4 py-2 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-ledger"
              />
            </div>

            <button
              type="button"
              onClick={onOpenScanner}
              className="action-quiet w-full shrink-0 text-xs sm:w-auto sm:text-sm"
            >
              <QrCode className="w-4 h-4 text-ledger-deep" />
              <span>Camera Barcode Scanner</span>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3" aria-label="Inventory stock categories">
            {stockClassCards.map((card) => {
              const count = inventoryList.filter((item) => getStockClass(item) === card.key).length;
              const isActive = activeStockClass === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setActiveStockClass(isActive ? 'ALL' : card.key)}
                  aria-pressed={isActive}
                  className={`rounded-sm border p-4 text-left transition-colors ${isActive ? 'border-ledger bg-ledger-soft ring-2 ring-ledger-rule' : 'border-rule bg-paper'}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-ink">{card.label}</span>
                    <span className={`rounded-sm px-2.5 py-1 text-xs font-medium ${card.tone === 'emerald' ? 'bg-ledger-soft text-ledger-deep' : 'bg-oxblood-soft text-oxblood-deep'}`}>{count}</span>
                  </div>
                  <span className="mt-1 block text-xs font-semibold text-ink-3">{card.detail}</span>
                </button>
              );
            })}
          </div>
          {activeStockClass !== 'ALL' && (
             <button type="button" onClick={() => setActiveStockClass('ALL')} className="text-left text-xs font-medium text-ledger-deep underline decoration-ledger-rule underline-offset-4 hover:text-ledger-deep">
              Show all stock categories
            </button>
          )}

          {/* Inventory Table & Mobile Cards */}
          <div className="wayfinding-card overflow-hidden">
            {filteredInventory.length === 0 && (
              <div className="px-4 py-8 text-sm font-medium text-ink-3" role="status">
                {inventoryList.length === 0 ? 'No inventory records returned.' : 'No inventory records match the current filters.'}
              </div>
            )}
            {/* Mobile Card View */}
            <div className="block sm:hidden p-3.5 space-y-3 bg-paper-2/50">
              {filteredInventory.map((item) => (
                <div
                  key={item.id}
                  className="bg-paper p-4 rounded-sm border border-rule space-y-3"
                >
                  <div className="flex justify-between items-center gap-2 border-b border-rule pb-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSkuModal(item);
                      }}
                      className="font-medium font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs flex items-center gap-1.5 transition-all group cursor-pointer whitespace-nowrap"
                    >
                      <Barcode className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                      <span>{item.sku}</span>
                      <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5" />
                    </button>

                    <span className="px-2.5 py-1 rounded-sm bg-paper-3 text-ink text-xs font-bold flex items-center gap-1 shrink-0">
                      <Building2 className="w-3.5 h-3.5 text-ledger-deep" />
                      {item.location}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm text-ink leading-snug">{item.description}</h4>
                    <div className="flex items-center gap-2 text-xs font-semibold text-ink-3 pt-0.5">
                      <span className="font-mono text-ink-3">Lot: {item.lotNumber}</span>
                      <span>&bull;</span>
                      <span className="text-oxblood-deep font-bold flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-oxblood-deep" />
                        Exp: {item.expiryDate}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-rule text-center">
                    <div className="bg-paper-2 p-2 rounded-sm border border-rule">
                      <span className="text-[10px] font-semibold uppercase text-ink-3 block">On-Hand</span>
                      <span className="font-mono font-semibold text-ink text-sm">{item.onHand}</span>
                    </div>
                    <div className="bg-oxblood-soft/60 p-2 rounded-sm border border-oxblood-rule">
                      <span className="text-[10px] font-semibold uppercase text-oxblood-deep block">Reserved</span>
                      <span className="font-mono font-semibold text-oxblood-deep text-sm">{item.reserved}</span>
                    </div>
                    <div className="bg-ledger-soft p-2 rounded-sm border border-ledger-rule">
                      <span className="text-[10px] font-semibold uppercase text-ledger-deep block">Available</span>
                      <span className="font-mono font-semibold text-ledger-deep text-base">{item.available}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">Inventory stock records</caption>
                <thead className="bg-paper-2 text-ink-2 font-medium border-b border-rule text-xs">
                  <tr>
                    <th scope="col" className="p-4">SKU / Barcode</th>
                    <th scope="col" className="p-4">Item Description</th>
                    <th scope="col" className="p-4">Location</th>
                    <th scope="col" className="p-4 text-right">Available</th>
                    <th scope="col" className="p-4 text-center">Status</th>
                    <th scope="col" className="p-4 text-center">Primary action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule font-medium text-ink">
                  {filteredInventory.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-ledger-soft/50 transition group"
                    >
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => setSelectedSkuModal(item)}
                           className="font-medium font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs sm:text-sm flex items-center gap-1.5 transition-all group cursor-pointer whitespace-nowrap"
                          title="Click to inspect SKU barcode details & batch FEFO"
                        >
                          <Barcode className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                          <span>{item.sku}</span>
                          <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5 opacity-80 group-hover:opacity-100" />
                        </button>
                      </td>
                      <td className="p-4 font-medium text-ink">{item.description}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-sm bg-paper-3 text-ink text-xs font-medium flex items-center gap-1.5 w-fit">
                          <Building2 className="w-3.5 h-3.5 text-ledger-deep" />
                          {item.location}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-ledger-deep text-base">
                        {item.available}
                      </td>
                      <td className="p-4 text-center">
                        {Number(item.available ?? item.onHand ?? 0) < 50 ? <span className="inline-flex rounded-sm border border-oxblood-rule bg-oxblood-soft px-3 py-1.5 text-xs font-medium text-oxblood-deep">Critical stock</span> : <span className="inline-flex rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1.5 text-xs font-medium text-ledger-deep">Available</span>}
                      </td>
                      <td className="p-4 text-center"><button type="button" onClick={() => setSelectedSkuModal(item)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-2 text-xs font-medium text-ledger-deep transition hover:bg-ledger hover:text-paper"><Eye className="h-4 w-4" /> Inspect</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'REPLENISHMENT' && (
        <div className="space-y-5">
          <AttentionBox tone="warning" className="p-4 sm:p-5 rounded-sm text-xs sm:text-sm font-normal space-y-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-oxblood-deep sm:text-base">
              <ShieldCheck className="w-5 h-5 text-oxblood-deep shrink-0" />
              Demand-driven replenishment rules (Blueprint section 3)
            </p>
            <div className="space-y-1 font-normal leading-relaxed text-oxblood-deep">
              <p>Replenishment is triggered by actual available stock, reservations, open customer demand, lead time, and critical levels:</p>
              <p>&bull; <span className="font-medium">Class 1 (Core stock)</span>: Reorder automatically at critical level + 10% safety buffer.</p>
              <p>&bull; <span className="font-medium">Class 2 (Controlled)</span>: Requires demand forecast review before purchase order creation.</p>
              <p>&bull; <span className="font-medium">Class 3 (Short-expiry / special)</span>: Hard-blocked without a linked customer PO to prevent over-stocking.</p>
            </div>
          </AttentionBox>

          {/* Replenishment Planner Table & Mobile Cards */}
          <div className="bg-paper rounded-sm border border-rule/90 overflow-hidden">
            {replenishmentPlannerList.length === 0 && (
              <div className="px-4 py-8 text-sm font-medium text-ink-3" role="status">No replenishment recommendations returned.</div>
            )}
            {/* Mobile Card View for Replenishment */}
            <div className="block sm:hidden p-3.5 space-y-3 bg-paper-2/50">
              {replenishmentPlannerList.map((item) => (
                <div
                  key={item.id}
                  className="bg-paper p-4 rounded-sm border border-rule space-y-3"
                >
                  <div className="flex justify-between items-center gap-2 border-b border-rule pb-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const matched = inventoryList.find((i: any) => i.sku === item.sku);
                        if (matched) setSelectedSkuModal(matched);
                      }}
                      className="font-semibold font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs flex items-center gap-1.5 transition-all group cursor-pointer whitespace-nowrap"
                    >
                      <Barcode className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                      <span>{item.sku}</span>
                      <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5" />
                    </button>

                    <span className="px-2.5 py-0.5 bg-paper-3 text-ink-2 text-xs font-medium rounded-sm border border-rule">
                      {item.itemClass}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-medium text-sm text-ink leading-snug">{item.description}</h4>
                    <p className="text-xs text-ink-3 font-semibold">{item.supplier} &bull; Lead: {item.leadTimeDays} days</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-rule text-center">
                    <div className="bg-paper-2 p-2 rounded-sm border border-rule">
                      <span className="text-[10px] font-medium text-ink-3 block">Available</span>
                      <span className="font-mono font-semibold text-ink text-sm">{item.availableStock}</span>
                    </div>
                    <div className="bg-paper-2 p-2 rounded-sm border border-rule">
                      <span className="text-[10px] font-medium text-ink-3 block">Demand</span>
                      <span className="font-mono font-semibold text-ledger-deep text-sm">{item.openDemand}</span>
                    </div>
                    <div className="bg-oxblood-soft/60 p-2 rounded-sm border border-oxblood-rule">
                      <span className="text-[10px] font-medium text-oxblood-deep block">Proposed order</span>
                      <span className="font-mono font-semibold text-oxblood-deep text-sm">{item.proposedOrderQty}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">Demand replenishment recommendations</caption>
                <thead className="bg-paper-2 text-ink-2 font-medium border-b border-rule text-xs">
                  <tr>
                    <th scope="col" className="p-4">SKU / Class</th>
                    <th scope="col" className="p-4">Description / Supplier</th>
                    <th scope="col" className="p-4 text-right">Proposed Order Qty</th>
                    <th scope="col" className="p-4 text-center">Stock signal</th>
                    <th scope="col" className="p-4 text-center">Status</th>
                    <th scope="col" className="p-4 text-center">Primary action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule font-medium text-ink">
                  {replenishmentPlannerList.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-ledger-soft/70 transition-all duration-150 group"
                    >
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => {
                            const matched = inventoryList.find((i: any) => i.sku === item.sku);
                            if (matched) setSelectedSkuModal(matched);
                          }}
                          className="font-medium font-mono text-ledger-deep bg-ledger-soft/90 border border-ledger-rule/90 hover:bg-ledger hover:text-paper px-3 py-1.5 rounded-sm text-xs sm:text-sm flex items-center gap-1.5 transition-all group cursor-pointer whitespace-nowrap"
                          title="Click to inspect SKU barcode details & batch FEFO"
                        >
                          <Barcode className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                          <span>{item.sku}</span>
                          <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5 opacity-80 group-hover:opacity-100" />
                        </button>
                        <span className="inline-block mt-2 px-2.5 py-0.5 bg-paper-3 text-ink-2 text-xs font-medium rounded-sm border border-rule">
                          {item.itemClass}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-ink text-sm sm:text-base">{item.description}</div>
                        <div className="text-xs text-ink-3 font-medium mt-0.5">{item.supplier} &bull; Lead time: <span className="font-semibold text-ink">{item.leadTimeDays} days</span></div>
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-ledger-deep text-base sm:text-lg">
                        {item.proposedOrderQty}
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-medium text-ink-2">{item.availableStock} available · {item.openCustomerDemand} open demand</span>
                      </td>
                      <td className="p-4 text-center">
                        {item.itemClass.includes('Class 3') && (
                          <div className="space-y-1">
                            <span className="px-3 py-1 bg-ledger-soft text-ledger-deep border border-ledger-rule text-xs font-medium rounded-sm inline-flex items-center gap-1.5">
                              <FileCheck className="w-4 h-4 text-ledger-deep" />
                              Customer PO Linked
                            </span>
                            <p className="text-xs font-mono text-ink-3 font-medium">{item.linkedCustomerPO}</p>
                          </div>
                        )}
                        {item.itemClass.includes('Class 1') && (
                          <span className="px-3 py-1 bg-oxblood-soft text-oxblood-deep border border-oxblood-rule text-xs font-medium rounded-sm inline-flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-oxblood-deep" />
                            Buffer +10% Applied
                          </span>
                        )}
                        {item.itemClass.includes('Class 2') && (
                          <span className="px-3 py-1 bg-ledger-soft text-ledger-deep border border-ledger-rule text-xs font-medium rounded-sm inline-flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-ledger-deep" />
                            Forecast Verified
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center"><button type="button" onClick={() => { const matched = inventoryList.find((i: any) => i.sku === item.sku); if (matched) setSelectedSkuModal(matched); }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-2 text-xs font-medium text-ledger-deep transition hover:bg-ledger hover:text-paper"><Eye className="h-4 w-4" /> Inspect</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SKU Barcode & Stock Detail Modal Overlay */}
      {selectedSkuModal && (
        <AccessibleModal
          isOpen={Boolean(selectedSkuModal)}
          onClose={() => setSelectedSkuModal(null)}
          title={`SKU details: ${selectedSkuModal.sku}`}
          description="Inventory record details and stock actions."
          size="lg"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-6 p-6 text-ink text-sm sm:p-8">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-rule pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-ledger-deep text-paper rounded-sm">
                  <Barcode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-ink sm:text-lg">
                    SKU details: {selectedSkuModal.sku}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-3 font-medium">{selectedSkuModal.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSkuModal(null)}
                aria-label="Close SKU inspector"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm p-2 text-ink-3 transition hover:bg-paper-3 hover:text-ink-2 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="p-4 bg-paper-3 rounded-sm">
                <span className="text-xs text-ink-3 font-bold block uppercase tracking-wider">On-Hand Stock</span>
                <span className="font-mono font-semibold text-ink text-xl">{selectedSkuModal.onHand}</span>
              </div>
              <div className="p-4 bg-oxblood-soft border border-oxblood-rule rounded-sm">
                <span className="text-xs text-oxblood-deep font-bold block uppercase tracking-wider">Reserved (3-Day)</span>
                <span className="font-mono font-semibold text-oxblood-deep text-xl">{selectedSkuModal.reserved}</span>
              </div>
              <div className="p-4 bg-ledger-soft border border-ledger-rule rounded-sm">
                <span className="text-xs text-ledger-deep font-bold block uppercase tracking-wider">Available Stock</span>
                <span className="font-mono font-semibold text-ledger-deep text-xl">{selectedSkuModal.available}</span>
              </div>
            </div>

            {/* Batch & Location Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-paper-2 border border-rule rounded-sm font-semibold text-sm">
              <div className="flex justify-between items-center">
                <span className="text-ink-3 font-bold">Warehouse Location:</span>
                <span className="font-semibold text-ink text-base">{selectedSkuModal.location}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-ink-3 font-bold">Batch / Lot Number:</span>
                <span className="font-mono font-semibold text-ledger-deep text-base">{selectedSkuModal.lotNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-ink-3 font-bold">FEFO Expiry Date:</span>
                <span className="font-semibold text-oxblood-deep text-base">{selectedSkuModal.expiryDate}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-ink-3 font-bold">Unit Metric:</span>
                <span className="font-semibold text-ink text-base">{selectedSkuModal.unit || 'Kits'}</span>
              </div>
            </div>

            {/* Visual Barcode Tag Graphic */}
            <div className="p-4 bg-paper border border-rule-strong rounded-sm text-center space-y-2">
              <span className="text-xs font-semibold text-ink-3 uppercase tracking-widest block">Scannable GS1 Barcode Preview</span>
              <div className="font-mono font-semibold text-2xl tracking-[0.3em] text-ink select-all py-2">
                ||| | |||| | ||| |||| | | |||
              </div>
              <span className="font-mono text-xs text-ink-3 font-semibold">*ACC-{selectedSkuModal.sku}*</span>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSkuModal(null);
                  onOpenAddStock();
                }}
                className="px-5 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add stock batch</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedSkuModal(null)}
                className="px-6 py-3 bg-rule hover:bg-rule-strong text-ink font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </AccessibleModal>
      )}
    </div>
  );
};
