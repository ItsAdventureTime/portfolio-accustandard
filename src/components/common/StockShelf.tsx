import React from 'react';
import { ProductDrawing } from '@/components/illustrations/ProductDrawing';
import type { ShelfProduct } from '@/lib/stock';
import { formatCount, toneClass } from '@/lib/workflow';

interface StockShelfProps {
  label: string;
  products: readonly ShelfProduct[];
  /** Wraps the product name in the link that opens its lots. */
  renderLink: (product: ShelfProduct, className: string, name: string) => React.ReactNode;
}

/** The pack size stays in the lot list. The shelf shows the name only. */
const shortName = (description: string) => description.replace(/,\s*\d+\s*(x|tests|vials|per|L\b|mL).*$/i, '');

const DASHBOARD_PRODUCTS = 8;

/** Products as they stand in the warehouse, with what is available to sell. */
export function StockShelf({ label, products, renderLink }: StockShelfProps) {
  return (
    <ul className="lh-shelf" aria-label={label} data-long={products.length > DASHBOARD_PRODUCTS}>
      {products.map((product) => (
        <li key={product.sku}>
          <div className="lh-shelf-art">
            <ProductDrawing sku={product.sku} />
          </div>
          {renderLink(product, 'lh-shelf-name', shortName(product.description))}
          <span className="lh-shelf-count">{`${formatCount(product.available)} ${product.unit}`}</span>
          {product.notes.map((note) => (
            <span key={note.label} className={`block font-semibold ${toneClass(note.tone)}`}>{note.label}</span>
          ))}
        </li>
      ))}
    </ul>
  );
}
