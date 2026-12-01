import React from 'react';
import { Search, RotateCcw, LayoutGrid, Table } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from './Button';
import { Card } from './Card';
import { Dropdown } from './Dropdown';
import { SearchInput } from './Input';

export function FilterDrawer({
  searchQuery,
  onSearchChange,
  selectedRarity,
  onRarityChange,
  rarities = ['All', 'Common', 'Elite', 'Hero', 'Legend', 'Special', 'Unique'],
  viewMode = 'grid',
  onViewModeChange,
  onReset,
  totalResults = 0,
  children
}) {
  const { t } = useTranslation();

  return (
    <Card className="space-y-4 p-4 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <SearchInput variant="toolbar"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('common.filterCatalog')}
            className="bg-slate-950 pl-9 pr-4 py-2 placeholder-slate-400"
          />
        </div>

        {/* Filters bar */}
        <div className="flex w-full flex-wrap items-stretch gap-2 sm:w-auto sm:items-center sm:gap-3">
          {rarities && (
            <Dropdown
              value={selectedRarity}
              onChange={(e) => onRarityChange(e.target.value)}
              className="min-w-0 flex-1 text-xs px-3 py-2 focus:outline-none font-medium sm:flex-none"
            >
              <option value="All">{t('common.allRarities')}</option>
              {rarities.filter(r => r !== 'All').map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Dropdown>
          )}

          {children}

          {/* View mode toggle */}
          {onViewModeChange && (
            <div className="flex items-center rounded-lg bg-slate-950 p-1 space-x-1">
              <Button variant="unstyled"
                onClick={() => onViewModeChange('grid')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                title={t('common.gridView')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button variant="unstyled"
                onClick={() => onViewModeChange('table')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                title={t('common.tableView')}
              >
                <Table className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Reset button */}
          {onReset && (
            <Button variant="muted"
              onClick={onReset}
              className="flex min-h-9 items-center justify-center space-x-1 px-2 py-1.5 text-xs font-medium transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('common.resetFilters')}</span>
            </Button>
          )}
        </div>

      </div>

      {/* Results Count Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/40">
        <span>{t('common.resultsFound', { count: totalResults })}</span>
      </div>
    </Card>
  );
}
