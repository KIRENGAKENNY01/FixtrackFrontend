'use client';

import type { ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  search?: { value: string; onChange: (value: string) => void; placeholder?: string };
  filters?: ReactNode;
  actions?: ReactNode;
  page?: number;
  totalPages?: number;
  total?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  skeletonRows?: number;
  onRowClick?: (row: T) => void;
  /** Optional extra classes for one row, for example an unread tint. */
  rowClassName?: (row: T) => string;
}

function rangeText(page: number, limit: number, total: number) {
  if (total === 0) return 'Showing 0 entries';
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return `Showing ${from} to ${to} of ${total} entries`;
}

function pageWindow(page: number, totalPages: number) {
  const size = Math.min(5, totalPages);
  let start = Math.max(1, page - Math.floor(size / 2));
  if (start + size - 1 > totalPages) start = Math.max(1, totalPages - size + 1);
  return Array.from({ length: size }, (_, index) => start + index);
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  error = null,
  emptyTitle = 'No records yet',
  emptyDescription = 'Records will appear here when they are created.',
  search,
  filters,
  actions,
  page = 1,
  totalPages = 1,
  total = rows.length,
  limit = 10,
  onPageChange,
  skeletonRows = 6,
  onRowClick,
  rowClassName,
}: DataTableProps<T>) {
  const hasSearch = Boolean(search && search.value);
  const pages = pageWindow(page, Math.max(totalPages, 1));

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 border-b border-border px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {search ? (
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search.value}
                onChange={(event) => search.onChange(event.target.value)}
                placeholder={search.placeholder ?? 'Search…'}
                className="h-8 w-full min-w-[180px] rounded-lg border border-border bg-surface-inset pl-8 pr-2 text-xs text-foreground placeholder:text-muted-foreground/70 sm:w-56"
              />
            </div>
          ) : null}
          {filters}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left" style={{ minWidth: Math.max(640, columns.length * 140) }}>
          <thead>
            <tr className="h-12 border-b border-border bg-surface-inset">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'whitespace-nowrap px-3.5 text-[12px] font-medium text-muted-foreground',
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`} className="border-b border-border">
                  {columns.map((column) => (
                    <td key={column.key} className="px-3.5 py-4">
                      <div className="h-3 w-full max-w-[160px] animate-pulse rounded bg-surface-inset" />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-14 text-center">
                  <p className="text-sm font-medium text-danger">Could not load data</p>
                  <p className="mt-1 text-xs text-muted-foreground">{error}</p>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-14 text-center">
                  <p className="text-sm font-medium text-foreground">
                    {hasSearch ? 'No matching records' : emptyTitle}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {hasSearch
                      ? 'Try a different search term or clear the filters.'
                      : emptyDescription}
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'border-b border-border transition-colors last:border-0 hover:bg-muted/60',
                    onRowClick ? 'cursor-pointer' : '',
                    rowClassName?.(row),
                  )}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn('px-3.5 py-3 text-[13px] text-foreground', column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-2 border-t border-border px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1 || !onPageChange}
            onClick={() => onPageChange?.(page - 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
          </button>
          {pages.map((number) => (
            <button
              key={number}
              type="button"
              aria-current={number === page ? 'page' : undefined}
              onClick={() => onPageChange?.(number)}
              className={cn(
                'inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-[11px] font-medium transition-colors',
                number === page
                  ? 'bg-primary-500 text-brandInk'
                  : 'border border-border text-muted-foreground hover:bg-muted',
              )}
            >
              {number}
            </button>
          ))}
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= totalPages || !onPageChange}
            onClick={() => onPageChange?.(page + 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground">{rangeText(page, limit, total)}</p>
      </div>
    </div>
  );
}
