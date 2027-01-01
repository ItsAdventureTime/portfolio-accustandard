'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, Search } from 'lucide-react';
import type { Fact } from '@/components/common/Field';
import { toneClass, type WorkflowTone } from '@/lib/workflow';

export interface RecordColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: T) => string | number;
  alignRight?: boolean;
  /** Shown from 1440px. Below that the value appears in the row details. */
  wideOnly?: boolean;
  /** Left out of the phone card. Use it for links that repeat the card buttons. */
  hideInCard?: boolean;
  nowrap?: boolean;
}

interface RecordTableProps<T> {
  caption: string;
  rows: readonly T[];
  rowId: (row: T) => string;
  /** The first column names the record and opens its details. */
  columns: readonly RecordColumn<T>[];
  status?: (row: T) => { label: string; tone: WorkflowTone };
  details?: (row: T) => readonly Fact[];
  actions?: (row: T) => React.ReactNode;
  initialSort?: { key: string; direction: 'asc' | 'desc' };
  /** The record that is open at the start. Without a match the first one opens. */
  openFirst?: (row: T) => boolean;
  emptyText: string;
  onClearFilters?: () => void;
}

export function RecordTable<T>({
  caption,
  rows,
  rowId,
  columns,
  status,
  details,
  actions,
  initialSort,
  openFirst,
  emptyText,
  onClearFilters,
}: RecordTableProps<T>) {
  const [sort, setSort] = useState(initialSort ?? null);
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const [hasMoved, setHasMoved] = useState(false);

  const sortedRows = useMemo(() => {
    const column = columns.find((item) => item.key === sort?.key);
    if (!sort || !column?.sortValue) return rows;
    const direction = sort.direction === 'asc' ? 1 : -1;
    const valueOf = column.sortValue;
    return [...rows].sort((a, b) => {
      const left = valueOf(a);
      const right = valueOf(b);
      const order =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right), 'en', { numeric: true });
      return order * direction;
    });
  }, [columns, rows, sort]);

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 border border-line bg-canvas-tint px-5 py-6 text-sm text-ink">
        <p>{emptyText}</p>
        {onClearFilters && (
          <button type="button" className="lh-btn-secondary" onClick={onClearFilters}>
            Clear filters
          </button>
        )}
      </div>
    );
  }

  const canOpen = Boolean(details);
  const startRow = openFirst ? sortedRows.find(openFirst) ?? sortedRows[0] : sortedRows.length === 1 ? sortedRows[0] : null;
  const openId = choice === undefined ? (startRow && rowId(startRow)) : choice;
  const [nameColumn, ...otherColumns] = columns;
  const columnCount = columns.length + (status ? 1 : 0);

  const toggleSort = (key: string) =>
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );

  const header = (column: RecordColumn<T>) => {
    const isActive = sort?.key === column.key;
    const className = `${column.alignRight ? 'text-right' : ''} ${column.wideOnly ? 'hidden min-[1440px]:table-cell' : ''}`;
    if (!column.sortValue) {
      return (
        <th key={column.key} scope="col" className={className}>
          {column.header}
        </th>
      );
    }
    const Chevron = sort?.direction === 'asc' ? ChevronUp : ChevronDown;
    return (
      <th
        key={column.key}
        scope="col"
        className={className}
        aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
      >
        <button
          type="button"
          onClick={() => toggleSort(column.key)}
          className={`inline-flex min-h-[32px] items-center gap-1 bg-transparent p-0 font-semibold text-white underline-offset-4 hover:underline ${column.alignRight ? 'ml-auto' : ''}`}
        >
          {column.header}
          {isActive && <Chevron className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
        </button>
      </th>
    );
  };

  return (
    <>
      <div className="lh-table-frame hidden lg:block">
        <table className="lh-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map(header)}
              {status && <th scope="col">Status</th>}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row) => {
              const id = rowId(row);
              const isOpen = canOpen && id === openId;
              const rowStatus = status?.(row);
              return (
                <React.Fragment key={id}>
                  <tr className={isOpen ? 'lh-row-selected' : undefined}>
                    <td className={`whitespace-nowrap ${canOpen ? 'font-semibold' : ''}`}>
                      {canOpen ? (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={isOpen ? `details-${id}` : undefined}
                          onClick={() => {
                            setChoice(isOpen ? null : id);
                            setHasMoved(true);
                          }}
                          className="inline-flex min-h-[32px] items-center gap-1.5 bg-transparent p-0 font-semibold text-brand-blue underline-offset-4 hover:underline"
                        >
                          <ChevronRight className="lh-disclosure h-4 w-4 shrink-0" data-open={isOpen} aria-hidden="true" />
                          {nameColumn.cell(row)}
                        </button>
                      ) : (
                        nameColumn.cell(row)
                      )}
                    </td>
                    {otherColumns.map((column) => (
                      <td
                        key={column.key}
                        className={`${column.alignRight ? 'whitespace-nowrap text-right' : ''} ${column.nowrap ? 'whitespace-nowrap' : ''} ${column.wideOnly ? 'hidden min-[1440px]:table-cell' : ''}`}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                    {rowStatus && (
                      <td className={`whitespace-nowrap font-semibold ${toneClass(rowStatus.tone)}`}>{rowStatus.label}</td>
                    )}
                  </tr>
                  {isOpen && details && (
                    <tr className="lh-row-detail">
                      <td colSpan={columnCount} id={`details-${id}`}>
                        <div className="lh-record-detail" data-moved={hasMoved}>
                          <dl>
                            {otherColumns
                              .filter((column) => column.wideOnly)
                              .map((column) => (
                                <div key={column.key} className="min-[1440px]:hidden">
                                  <dt>{column.header}</dt>
                                  <dd>{column.cell(row)}</dd>
                                </div>
                              ))}
                            {details(row).map((fact) => (
                              <div key={fact.label}>
                                <dt>{fact.label}</dt>
                                <dd>{fact.value}</dd>
                              </div>
                            ))}
                          </dl>
                          {/* Keeps this record open after its action moves it out of the start position. */}
                          {actions && (
                            <div className="flex flex-wrap items-center gap-2" onClickCapture={() => setChoice(id)}>
                              {actions(row)}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-2 lg:hidden">
        {sortedRows.map((row) => {
          const rowActions = actions?.(row);
          const rowStatus = status?.(row);
          const facts: readonly Fact[] = [
            ...otherColumns.filter((column) => !column.hideInCard).map((column) => ({ label: column.header, value: column.cell(row) })),
            ...(details?.(row) ?? []),
          ];
          return (
            <article key={rowId(row)} className="border border-brand-navy bg-canvas">
              <div className="flex items-center justify-between gap-3 bg-brand-navy px-3.5 py-2.5 text-[15px] font-semibold text-white">
                <h2>{nameColumn.cell(row)}</h2>
                {rowStatus && <span className="text-right">{rowStatus.label}</span>}
              </div>
              <dl className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-3 gap-y-1.5 p-3.5 text-sm tabular-nums">
                {facts.map((fact) => (
                  <React.Fragment key={fact.label}>
                    <dt className="text-ink-muted">{fact.label}</dt>
                    <dd className="break-words text-ink">{fact.value}</dd>
                  </React.Fragment>
                ))}
              </dl>
              {rowActions && <div className="lh-card-actions">{rowActions}</div>}
            </article>
          );
        })}
      </div>
    </>
  );
}

interface PageHeaderProps {
  title: string;
  summary: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, summary, children }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 tabIndex={-1} className="lh-page-title focus:outline-none">
          {title}
        </h1>
        <p className="mt-1 max-w-[70ch] text-sm text-ink-muted">{summary}</p>
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

interface FilterBarProps {
  searchLabel: string;
  searchText: string;
  onSearchChange: (text: string) => void;
  shown: number;
  total: number;
  children?: React.ReactNode;
}

export function FilterBar({ searchLabel, searchText, onSearchChange, shown, total, children }: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex w-full items-center sm:w-[300px]">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
        <input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={searchText}
          onChange={(event) => onSearchChange(event.target.value)}
          className="lh-filter w-full pl-9"
        />
      </div>
      {children}
      <p role="status" aria-live="polite" className="ml-auto text-sm text-ink-muted tabular-nums">
        {shown} of {total}
      </p>
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ReadonlyArray<readonly [value: string, label: string]>;
}

export function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="lh-filter max-w-full">
      {options.map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>
          {optionLabel}
        </option>
      ))}
    </select>
  );
}

interface TabsProps<K extends string> {
  label: string;
  tabs: ReadonlyArray<readonly [key: K, label: string]>;
  active: K;
  onSelect: (key: K) => void;
}

/** Switches between lists on one screen. Each list is a view, so these are toggle buttons. */
export function ViewSwitch<K extends string>({ label, tabs, active, onSelect }: TabsProps<K>) {
  return (
    <div role="group" aria-label={label} className="lh-switch">
      {tabs.map(([key, tabLabel]) => (
        <button key={key} type="button" aria-pressed={key === active} onClick={() => onSelect(key)}>
          {tabLabel}
        </button>
      ))}
    </div>
  );
}

export const LinkButton = ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    {...props}
    className="lh-tap min-h-[32px] bg-transparent p-0 text-left font-semibold text-brand-blue underline underline-offset-4"
  >
    {children}
  </button>
);
