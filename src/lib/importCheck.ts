export const IMPORT_COLUMNS = ['sku', 'location', 'lot_number', 'expiry_date', 'quantity', 'unit_cost'] as const;

export interface ImportCheck {
  rowCount: number;
  problems: Array<{ row: number; text: string }>;
}

/** Splits CSV text into rows. Quoted cells may contain commas, quotes, and line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let isQuoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (isQuoted) {
      if (char === '"' && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') isQuoted = false;
      else cell += char;
    } else if (char === '"') isQuoted = true;
    else if (char === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  row.push(cell.trim());
  rows.push(row);
  return rows.filter((cells) => cells.some(Boolean));
}

const isRealDate = (value: string) => {
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(timestamp) && new Date(timestamp).toISOString().startsWith(value);
};

export function checkStockFile(text: string, knownSkus: readonly string[]): ImportCheck {
  const [header = [], ...rows] = parseCsv(text);
  const names = header.map((name) => name.toLowerCase().replace(/\s+/g, '_'));
  const missing = IMPORT_COLUMNS.filter((name) => !names.includes(name));
  if (missing.length > 0) {
    return { rowCount: rows.length, problems: [{ row: 0, text: `Missing ${missing.length === 1 ? 'column' : 'columns'}: ${missing.join(', ')}.` }] };
  }
  if (rows.length === 0) return { rowCount: 0, problems: [{ row: 0, text: 'The file has no rows below the column names.' }] };

  const known = new Set(knownSkus.map((sku) => sku.toUpperCase()));
  const problems: ImportCheck['problems'] = [];
  rows.forEach((cells, index) => {
    const value = (name: (typeof IMPORT_COLUMNS)[number]) => cells[names.indexOf(name)] ?? '';
    const report = (message: string) => problems.push({ row: index + 2, text: message });
    const sku = value('sku').toUpperCase();
    if (!sku) report('The SKU is missing.');
    else if (!known.has(sku)) report(`${sku} is not in the product list.`);
    if (!value('location')) report('The location is missing.');
    if (!value('lot_number')) report('The lot number is missing.');
    if (!isRealDate(value('expiry_date'))) report('The expiry date must look like 2027-10-31.');
    const quantity = Number(value('quantity'));
    if (!value('quantity') || !Number.isInteger(quantity) || quantity < 0) report('The quantity must be a whole number of zero or more.');
    const cost = Number(value('unit_cost'));
    if (!value('unit_cost') || !Number.isFinite(cost) || cost < 0) report('The unit cost must be a number of zero or more.');
  });
  return { rowCount: rows.length, problems };
}
