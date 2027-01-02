import { selectCriticalStock, selectSellableQuantity, type InventoryRecord } from './permissions';
import { daysUntil, formatCount, type WorkflowTone } from './workflow';

export const NEAR_EXPIRY_DAYS = 90;
const URGENT_EXPIRY_DAYS = 30;

export interface StockNote {
  label: string;
  tone: WorkflowTone;
}

export interface ShelfProduct {
  sku: string;
  description: string;
  available: number;
  unit: string;
  isLow: boolean;
  isExpiring: boolean;
  notes: StockNote[];
}

const inDays = (days: number) => (days === 0 ? 'today' : `in ${days} ${days === 1 ? 'day' : 'days'}`);

/** What a lot needs because of its date. Null when it can stay on the shelf. */
export function describeExpiry(expiryDate: unknown): (StockNote & { days: number }) | null {
  const days = daysUntil(expiryDate);
  if (days === null || days > NEAR_EXPIRY_DAYS) return null;
  if (days < 0) return { days, label: 'Expired', tone: 'problem' };
  return { days, label: `Expires ${inDays(days)}`, tone: days <= URGENT_EXPIRY_DAYS ? 'problem' : 'waiting' };
}

/** One entry for each product over all its lots. Products that need attention come first. */
export function groupShelfProducts(inventory: readonly InventoryRecord[]): ShelfProduct[] {
  const lowSkus = new Set(selectCriticalStock(inventory).map((lot) => lot.sku));
  const skus = [...new Set(inventory.map((lot) => String(lot.sku)))];

  return skus
    .map((sku) => {
      const lots = inventory.filter((lot) => String(lot.sku) === sku);
      const isLow = lowSkus.has(sku);
      // Lots that are used up no longer matter, but reserved stock expires too.
      const dated = lots
        .filter((lot) => Number(lot.onHand ?? lot.available ?? 0) > 0)
        .map((lot) => describeExpiry(lot.expiryDate))
        .filter((note) => note !== null)
        .sort((a, b) => a.days - b.days);
      const firstToExpire = dated[0];
      const expired = dated.filter((note) => note.days < 0).length;
      const next = dated.find((note) => note.days >= 0);
      const notes: StockNote[] = [
        ...(expired > 0
          ? [{ label: lots.length === 1 ? 'Expired' : `${expired} ${expired === 1 ? 'lot' : 'lots'} expired`, tone: 'problem' as const }]
          : []),
        ...(next
          ? [{ label: lots.length === 1 ? next.label : `One lot expires ${inDays(next.days)}`, tone: next.tone }]
          : []),
        ...(isLow ? [{ label: 'Low stock', tone: 'problem' as const }] : []),
      ];
      // Expiry within 30 days first, then low stock, then later dates.
      const urgency = firstToExpire && firstToExpire.tone === 'problem' ? firstToExpire.days : isLow ? 1_000 : firstToExpire ? 2_000 + firstToExpire.days : 3_000;
      return {
        urgency,
        product: {
          sku,
          description: String(lots[0].description ?? sku),
          available: lots.reduce((sum, lot) => sum + selectSellableQuantity(lot), 0),
          unit: String(lots[0].unit ?? 'units').toLowerCase(),
          isLow,
          isExpiring: Boolean(firstToExpire),
          notes: notes.length > 0 ? notes : [{ label: 'In stock', tone: 'done' as const }],
        },
      };
    })
    .sort((a, b) => a.urgency - b.urgency || a.product.sku.localeCompare(b.product.sku))
    .map((entry) => entry.product);
}

/** Quotation lines carry the product name only, so the name finds the product code. */
export const findSku = (inventory: readonly InventoryRecord[], description: unknown): string | undefined =>
  inventory.find((lot) => lot.description === description)?.sku;
