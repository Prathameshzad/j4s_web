'use client';
import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, MoreHorizontal, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button, IconButton } from '../Button/Button';
import { Spinner } from '../Spinner/Spinner';
import TableControls from './TableControls';
import { Table as BaseTable, TableHeader, TableBody, TableRow, TableHead, TableCell } from './BaseTable';
import { DishuEmpty } from '@/components/Dishu';

/** Does any text or number in the row, however deeply nested, contain the query? */
const matches = (value, q) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'object') return Object.values(value).some((v) => matches(v, q));
  return String(value).toLowerCase().includes(q);
};

/**
 * Data table: toolbar + sortable columns + empty / loading states + pagination.
 *
 * Two modes:
 *  - Client mode (default): the table holds its own search, filter and sort state and
 *    filters `data` itself.
 *  - Controlled mode: pass `searchTerm` (and/or `pagination`) when the page filters or pages
 *    the data itself, usually with <TableControls> above. The built-in search is then hidden
 *    and `data` is shown as given.
 *
 * columns: [{ header, accessor, render?(row), sortable?, className? }]
 * filters: [{ key, name, options: [{ label, value }] }]  (client mode)
 * pagination: { page, limit, total, totalPages }  (server paging)
 */
const Table = ({
  columns = [],
  data = [],
  filters = [],
  onAdd,
  addLabel = 'Add record',
  onExport,
  searchPlaceholder = 'Search records...',
  searchTerm: controlledSearch,
  emptyText = 'Nothing here yet',
  emptyMessage = 'Try adjusting your search or filters.',
  loading = false,
  showSearch = true,
  showFilters = true,
  showExport = true,
  showAdd = true,
  pagination = null,
  onPageChange = () => {},
  rowActions = null,
}) => {
  const controlled = controlledSearch !== undefined || !!pagination;
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const displayData = useMemo(() => {
    if (controlled) return data;
    let result = [...data];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter((row) => matches(row, q));
    }

    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') result = result.filter((row) => String(row[key]) === String(value));
    });

    if (sortConfig.key) {
      const dir = sortConfig.direction === 'asc' ? 1 : -1;
      result.sort((a, b) => {
        const A = a[sortConfig.key];
        const B = b[sortConfig.key];
        if (A < B) return -dir;
        if (A > B) return dir;
        return 0;
      });
    }
    return result;
  }, [controlled, data, searchTerm, activeFilters, sortConfig]);

  const handleSort = (key) => {
    if (controlled) return;
    setSortConfig((prev) => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const resetFilters = () => {
    setSearchTerm('');
    setActiveFilters({});
    setSortConfig({ key: null, direction: 'asc' });
  };

  const hasToolbar =
    (!controlled && showSearch) ||
    (!controlled && showFilters && filters.length > 0) ||
    (showExport && !!onExport) ||
    (showAdd && !!onAdd);

  const colCount = columns.length + 1;
  const totalPages = pagination ? Math.max(pagination.totalPages || 1, 1) : 1;

  return (
    <div className="space-y-4">
      {hasToolbar && (
        <div className="bg-white rounded-2xl border border-line-strong p-4 [&>div]:mb-0">
          <TableControls
            searchTerm={searchTerm}
            setSearchTerm={!controlled && showSearch ? setSearchTerm : undefined}
            searchPlaceholder={searchPlaceholder}
            filters={!controlled && showFilters ? filters : []}
            activeFilters={activeFilters}
            onFilterChange={(key, val) => setActiveFilters((prev) => ({ ...prev, [key]: val }))}
            onResetFilters={resetFilters}
            onExport={showExport ? onExport : undefined}
            onAdd={showAdd ? onAdd : undefined}
            addLabel={addLabel}
          />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-line-strong overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <BaseTable className="w-full border-separate border-spacing-0">
            <TableHeader>
              <TableRow className="bg-surface-alt/60">
                {columns.map((col, idx) => {
                  const sortable = col.sortable && !controlled;
                  const active = sortConfig.key === col.accessor;
                  return (
                    <TableHead
                      key={idx}
                      className={`px-5 py-4 text-[13px] font-semibold text-muted-ink border-b border-line ${col.className || ''}`}
                      aria-sort={sortable && active ? (sortConfig.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.accessor)}
                          className="group/head inline-flex items-center gap-2 hover:text-ink"
                        >
                          {col.header}
                          <span className="flex flex-col opacity-40 group-hover/head:opacity-100">
                            <ChevronUp className={`h-3 w-3 -mb-0.5 ${active && sortConfig.direction === 'asc' ? 'text-brand' : ''}`} />
                            <ChevronDown className={`h-3 w-3 ${active && sortConfig.direction === 'desc' ? 'text-brand' : ''}`} />
                          </span>
                        </button>
                      ) : (
                        col.header
                      )}
                    </TableHead>
                  );
                })}
                <TableHead className="px-5 py-4 text-right text-[13px] font-semibold text-muted-ink border-b border-line">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={colCount} className="py-16">
                    <div className="flex justify-center">
                      <Spinner label="Loading" />
                    </div>
                  </TableCell>
                </TableRow>
              ) : displayData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={colCount} className="text-center">
                    <DishuEmpty
                      title={emptyText}
                      message={emptyMessage}
                      action={
                        !controlled && (searchTerm || Object.keys(activeFilters).length > 0) ? (
                          <Button variant="soft" size="sm" onClick={resetFilters}>
                            Clear all filters
                          </Button>
                        ) : null
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                displayData.map((row, rowIdx) => (
                  <TableRow key={row.id ?? rowIdx} className="group hover:bg-surface-alt/50 transition-colors">
                    {columns.map((col, colIdx) => (
                      <TableCell key={colIdx} className={`px-5 py-4 text-sm font-semibold text-ink-soft border-b border-line ${col.className || ''}`}>
                        {col.render ? col.render(row) : row[col.accessor]}
                      </TableCell>
                    ))}
                    <TableCell className="px-5 py-4 text-right border-b border-line">
                      {rowActions ? rowActions(row) : <IconButton label="More actions" variant="ghost" size="sm" icon={<MoreHorizontal />} />}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </BaseTable>
        </div>

        {pagination && pagination.total > 0 && (
          <div className="px-6 py-4 border-t border-line flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[13px] font-medium text-muted-ink">
              Showing <span className="text-ink font-semibold">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
              <span className="text-ink font-semibold">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
              <span className="text-ink font-semibold">{pagination.total}</span> records
            </p>

            <nav className="flex items-center gap-2" aria-label="Pagination">
              <IconButton label="First page" variant="outline" shape="rounded" icon={<ChevronsLeft />} disabled={pagination.page <= 1} onClick={() => onPageChange(1)} />
              <IconButton label="Previous page" variant="outline" shape="rounded" icon={<ChevronLeft />} disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)} />
              <span className="flex items-center px-4 h-10 rounded-xl border border-line text-[13px] font-bold text-ink">
                {pagination.page} / {totalPages}
              </span>
              <IconButton label="Next page" variant="outline" shape="rounded" icon={<ChevronRight />} disabled={pagination.page >= totalPages} onClick={() => onPageChange(pagination.page + 1)} />
              <IconButton label="Last page" variant="outline" shape="rounded" icon={<ChevronsRight />} disabled={pagination.page >= totalPages} onClick={() => onPageChange(totalPages)} />
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default Table;
