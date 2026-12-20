'use client';
import React from 'react';
import { X, Download, Plus, LayoutList, LayoutGrid } from 'lucide-react';
import { SearchInput } from '../Input/Input';
import { Select } from '../Select/Select';
import { Button, IconButton } from '../Button/Button';

/**
 * Toolbar for a list page: search, filter dropdowns, clear, export / add / view toggle.
 * Every control is a design-system component; pages only pass data.
 *
 * filters: [{ key, name, options: [{ label, value }] }]. An "All <name>" option (value '')
 * is added to each filter, so activeFilters[key] === '' (or undefined) means "no filter".
 */
const TableControls = ({
  searchTerm = '',
  setSearchTerm,
  searchPlaceholder = 'Search...',
  filters = [],
  activeFilters = {},
  onFilterChange,
  onResetFilters,
  onExport,
  onAdd,
  addLabel = 'Add record',
  showSearch = true,
  showFilters = true,
  showExport = true,
  showAdd = true,
  viewMode,
  setViewMode,
  customActions = null,
}) => {
  const isActive = (v) => v !== undefined && v !== null && v !== '' && v !== 'all';
  const hasActive = !!searchTerm || Object.values(activeFilters).some(isActive);

  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-6">
      <div className="flex flex-wrap items-center gap-3">
        {showSearch && setSearchTerm && (
          <SearchInput
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder={searchPlaceholder}
            className="w-full md:w-72"
          />
        )}

        {showFilters &&
          filters.map((filter) => (
            <Select
              key={filter.key}
              size="sm"
              aria-label={filter.name}
              className="!w-full sm:!w-auto sm:min-w-[170px]"
              value={isActive(activeFilters[filter.key]) ? activeFilters[filter.key] : ''}
              onValueChange={(val) => onFilterChange?.(filter.key, val)}
              placeholder={`All ${filter.name}`}
              options={[{ value: '', label: `All ${filter.name}` }, ...(filter.options || [])]}
            />
          ))}

        {hasActive && onResetFilters && (
          <Button variant="ghost" size="sm" className="h-11" leftIcon={<X />} onClick={onResetFilters}>
            Clear
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto">
        {showExport && onExport && (
          <Button variant="outline" size="sm" className="h-11 flex-1 sm:flex-none" leftIcon={<Download />} onClick={onExport}>
            Export
          </Button>
        )}

        {setViewMode && (
          <div className="flex items-center gap-1 p-1 rounded-full bg-white border border-line" role="group" aria-label="View">
            <IconButton
              label="Table view"
              size="sm"
              variant="ghost"
              active={viewMode === 'table'}
              icon={<LayoutList />}
              onClick={() => setViewMode('table')}
            />
            <IconButton
              label="Card view"
              size="sm"
              variant="ghost"
              active={viewMode === 'card'}
              icon={<LayoutGrid />}
              onClick={() => setViewMode('card')}
            />
          </div>
        )}

        {showAdd && onAdd && (
          <Button size="sm" className="h-11 flex-1 sm:flex-none" leftIcon={<Plus />} onClick={onAdd}>
            {addLabel}
          </Button>
        )}

        {customActions}
      </div>
    </div>
  );
};

export default TableControls;
