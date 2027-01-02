'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, Search } from 'lucide-react';
import type { Fact } from '@/components/common/Field';
import { EmptyShelf } from '@/components/illustrations/ProductDrawing';
import { toneClass, type WorkflowTone } from '@/lib/workflow';

export interface RecordColumn<T> {
  key: string;
  header: string;
  /** `open` shows the details of this record. */
  cell: (row: T, open: () => void) => React.ReactNode;
  /** What the phone card shows instead, for a link that repeats a card button. */
  cardCell?: (row: T) => React.ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: T) => string | number;
  alignRight?: boolean;
  /** The screen width that has room for this column. Below it the value moves to the row details. */
  from?: 1280 | 1440 | 1536;
  /** Keeps such a value in view on the phone card. */
  inCard?: boolean;
  nowrap?: boolean;
}

interface RecordTableProps<T> {
  caption: string;
  rows: readonly T[];
  /** The same records before filtering. A record that changes here is marked for a moment. */
  allRows: readonly T[];
  rowId: (row: T) => string;
  /** The first column names the record and opens its details. */
  columns: readonly RecordColumn<T>[];
  /** Stands before the record name. Decoration only. */
  picture?: (row: T) => React.ReactNode;
  status?: (row: T) => { label: string; tone: WorkflowTone };
  details?: (row: T) => readonly Fact[];
  actions?: (row: T) => React.ReactNode;
  initialSort?: { key: string; direction: 'asc' | 'desc' };
  /** The record that is open at the start: the first one that waits for this person. A single result always opens. */
  openFirst?: (row: T) => boolean;
  emptyText: string;
  onClearFilters?: () => void;
}

const COLUMN_CLASS = { 1280: 'hidden xl:table-cell', 1440: 'hidden min-[1440px]:table-cell', 1536: 'hidden 2xl:table-cell' };
const DETAIL_CLASS = { 1280: 'xl:hidden', 1440: 'min-[1440px]:hidden', 1536: '2xl:hidden' };

const MAX_MARKED_ROWS = 2;
const NO_ROWS: ReadonlySet<string> = new Set();

/** Finds the one or two records that a save just changed. A full reload marks nothing. */
function useChangedRows<T>(allRows: readonly T[], rowId: (row: T) => string) {
  const seenRef = useRef<Map<string, string> | null>(null);
  const [changed, setChanged] = useState(NO_ROWS);

  useEffect(() => {
    const current = new Map(allRows.map((row) => [rowId(row), JSON.stringify(row)]));
    const seen = seenRef.current;
    seenRef.current = current;
    if (!seen) return;
    const ids = [...current].filter(([id, content]) => seen.get(id) !== content).map(([id]) => id);
    if (ids.length > 0) setChanged(ids.length > MAX_MARKED_ROWS ? NO_ROWS : new Set(ids));
  }, [allRows]);

  const handleAnimationEnd = (event: React.AnimationEvent) => {
    if (event.animationName === 'lh-mark') setChanged(NO_ROWS);
  };
  return { changed, handleAnimationEnd };
}

interface RecordCardProps {
  id: string;
  name: React.ReactNode;
  picture?: React.ReactNode;
  status?: { label: string; tone: WorkflowTone };
  facts: readonly Fact[];
  moreFacts: readonly Fact[];
  startOpen: boolean;
  actions: React.ReactNode;
  isChanged: boolean;
}

const CardFacts = ({ facts }: { facts: readonly Fact[] }) => (
  <dl className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
    {facts.map((fact) => (
      <React.Fragment key={fact.label}>
        <dt className="text-ink-muted">{fact.label}</dt>
        <dd className="break-words text-ink">{fact.value}</dd>
      </React.Fragment>
    ))}
  </dl>
);

/** One record below 1024px. The facts that help to pick a record come first, the rest opens on a tap. */
function RecordCard({ id, name, picture, status, facts, moreFacts, startOpen, actions, isChanged }: RecordCardProps) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const isOpen = choice ?? startOpen;
  return (
    <article className="lh-card lh-panel overflow-clip" data-changed={isChanged}>
      <div className="flex items-center gap-3 px-4 pt-3.5 text-[15px]">
        {picture && <span className="lh-picture">{picture}</span>}
        <h2 data-record-focus={id} tabIndex={-1} className="min-w-0 text-base font-bold text-brand-navy">{name}</h2>
        {status && <span className={`ml-auto text-right font-semibold ${toneClass(status.tone)}`}>{status.label}</span>}
      </div>
      <div className="px-4 pb-4 pt-3">
        <CardFacts facts={facts} />
        {moreFacts.length > 0 && isOpen && (
          <div id={`card-${id}`} className="lh-card-more" data-moved={choice !== null}>
            <CardFacts facts={moreFacts} />
          </div>
        )}
      </div>
      {moreFacts.length > 0 && (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `card-${id}` : undefined}
          onClick={() => setChoice(!isOpen)}
          className="flex w-full items-center gap-1.5 border-t border-line bg-canvas px-4 text-left text-sm font-semibold text-brand-blue"
        >
          <ChevronRight className="lh-disclosure h-4 w-4 shrink-0" data-open={isOpen} aria-hidden="true" />
          {isOpen ? 'Fewer details' : 'More details'}
          <span className="sr-only"> for {name}</span>
        </button>
      )}
      {actions && <div className="lh-card-actions">{actions}</div>}
    </article>
  );
}

/** Says why a list is empty, and how to fill it again. */
export function EmptyList({ text, onClearFilters }: { text: string; onClearFilters?: () => void }) {
  return (
    <div className="lh-panel flex flex-col items-center gap-4 px-5 py-10 text-center text-sm text-ink">
      <EmptyShelf />
      <p>{text}</p>
      {onClearFilters && (
        <button type="button" className="lh-btn-secondary" onClick={onClearFilters}>
          Clear filters
        </button>
      )}
    </div>
  );
}

export function RecordTable<T>({
  caption,
  rows,
  allRows,
  rowId,
  columns,
  picture,
  status,
  details,
  actions,
  initialSort,
  openFirst,
  emptyText,
  onClearFilters,
}: RecordTableProps<T>) {
  const { changed, handleAnimationEnd } = useChangedRows(allRows, rowId);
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
    return <EmptyList text={emptyText} onClearFilters={onClearFilters} />;
  }

  const canOpen = Boolean(details);
  const startRow = sortedRows.length === 1 ? sortedRows[0] : openFirst && sortedRows.find(openFirst);
  const openId = choice === undefined ? (startRow && rowId(startRow)) : choice;
  const [nameColumn, ...otherColumns] = columns;
  const openRow = (id: string) => {
    setChoice(id);
    setHasMoved(true);
  };
  const columnCount = columns.length + (status ? 1 : 0);

  const toggleSort = (key: string) =>
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );

  const header = (column: RecordColumn<T>) => {
    const isActive = sort?.key === column.key;
    const className = `${column.alignRight ? 'text-right' : ''} ${column.from ? COLUMN_CLASS[column.from] : ''}`;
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
          className={`inline-flex min-h-[32px] items-center gap-1 bg-transparent p-0 font-semibold underline-offset-4 hover:underline ${column.alignRight ? 'ml-auto' : ''}`}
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
          <tbody onAnimationEnd={handleAnimationEnd}>
            {sortedRows.map((row) => {
              const id = rowId(row);
              const isOpen = canOpen && id === openId;
              const rowStatus = status?.(row);
              const open = () => openRow(id);
              const name = canOpen ? (
                <button
                  type="button"
                  data-record-focus={id}
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? `details-${id}` : undefined}
                  onClick={() => {
                    setChoice(isOpen ? null : id);
                    setHasMoved(true);
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1.5 bg-transparent p-0 font-semibold text-brand-blue underline-offset-4 hover:underline"
                >
                  <ChevronRight className="lh-disclosure h-4 w-4 shrink-0" data-open={isOpen} aria-hidden="true" />
                  {nameColumn.cell(row, open)}
                </button>
              ) : (
                nameColumn.cell(row, open)
              );
              return (
                <React.Fragment key={id}>
                  <tr className={isOpen ? 'lh-row-selected' : undefined} data-changed={changed.has(id)}>
                    <td className={`whitespace-nowrap ${canOpen ? 'font-semibold' : ''}`}>
                      {picture ? (
                        <span className="flex items-center gap-3">
                          <span className="lh-picture">{picture(row)}</span>
                          {name}
                        </span>
                      ) : (
                        name
                      )}
                    </td>
                    {otherColumns.map((column) => (
                      <td
                        key={column.key}
                        className={`${column.alignRight ? 'whitespace-nowrap text-right' : ''} ${column.nowrap ? 'whitespace-nowrap' : ''} ${column.from ? COLUMN_CLASS[column.from] : ''}`}
                      >
                        {column.cell(row, open)}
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
                              .filter((column) => column.from)
                              .map((column) => (
                                <div key={column.key} className={column.from && DETAIL_CLASS[column.from]}>
                                  <dt>{column.header}</dt>
                                  <dd>{column.cell(row, open)}</dd>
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

      <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-2 lg:hidden" onAnimationEnd={handleAnimationEnd}>
        {sortedRows.map((row) => {
          const id = rowId(row);
          const toFact = (column: RecordColumn<T>): Fact => ({
            label: column.header,
            value: column.cardCell ? column.cardCell(row) : column.cell(row, () => openRow(id)),
          });
          const facts = otherColumns.filter((column) => !column.from || column.inCard).map(toFact);
          const moreFacts = [...otherColumns.filter((column) => column.from && !column.inCard).map(toFact), ...(details?.(row) ?? [])];
          return (
            <RecordCard
              key={id}
              id={id}
              name={nameColumn.cell(row, () => openRow(id))}
              picture={picture?.(row)}
              status={status?.(row)}
              facts={facts}
              moreFacts={moreFacts}
              startOpen={sortedRows.length === 1}
              actions={actions?.(row)}
              isChanged={changed.has(id)}
            />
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
    <div className="flex flex-col gap-4 pb-1 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 tabIndex={-1} className="lh-page-title focus:outline-none">
          {title}
        </h1>
        <p className="mt-1.5 max-w-[70ch] text-[15px] text-ink-muted">{summary}</p>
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
  /** Given only while a filter is set. */
  onClear?: () => void;
  children?: React.ReactNode;
}

export function FilterBar({ searchLabel, searchText, onSearchChange, shown, total, onClear, children }: FilterBarProps) {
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
      {onClear && shown > 0 && <LinkButton onClick={onClear}>Clear filters</LinkButton>}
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
  const listRef = useRef<HTMLDivElement>(null);

  // One line slides under the chosen list. CSS moves it, so a second click turns it around halfway.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const placeLine = () => {
      const current = list.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!current) return;
      list.style.setProperty('--line-x', `${current.offsetLeft}px`);
      list.style.setProperty('--line-y', `${current.offsetTop + current.offsetHeight}px`);
      list.style.setProperty('--line-width', String(current.offsetWidth));
    };
    placeLine();
    const observer = new ResizeObserver(placeLine);
    list.querySelectorAll('button').forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [active]);

  return (
    <div ref={listRef} role="group" aria-label={label} className="lh-switch">
      {tabs.map(([key, tabLabel]) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === active}
          onClick={() => {
            // The line has a place from the first paint. It moves only after a choice.
            listRef.current?.setAttribute('data-moved', 'true');
            onSelect(key);
          }}
        >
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
