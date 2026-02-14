import { AnimatePresence } from 'framer-motion';
import { Toolbar } from './Toolbar';
import { FilterCard } from './FilterCard';
import { FilterTable } from './FilterTable';
import { BulkActionBar } from './BulkActionBar';
import { useFilterStore } from '@/store/filterStore';
import { useFilteredFilters } from '@/hooks/useFilters';

export function Dashboard() {
  const viewMode = useFilterStore((s) => s.viewMode);
  const groupBy = useFilterStore((s) => s.groupBy);
  const selectedIds = useFilterStore((s) => s.selectedIds);
  const { grouped, total, matchCount } = useFilteredFilters();

  return (
    <div className="space-y-4">
      <Toolbar />

      <div className="flex items-center gap-2 text-xs text-surface-500">
        <span>{matchCount} of {total} filters</span>
        {selectedIds.size > 0 && <span>({selectedIds.size} selected)</span>}
      </div>

      {viewMode === 'card' ? (
        <div className="space-y-6">
          {Object.entries(grouped).map(([group, filters]) => (
            <div key={group}>
              {groupBy !== 'none' && (
                <h3 className="mb-3 text-sm font-semibold text-surface-600 dark:text-surface-400">
                  {group} <span className="font-normal text-surface-400">({filters.length})</span>
                </h3>
              )}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filters.map((filter) => (
                    <FilterCard key={filter.id} filter={filter} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([group, filters]) => (
            <div key={group}>
              {groupBy !== 'none' && (
                <h3 className="mb-3 text-sm font-semibold text-surface-600 dark:text-surface-400">
                  {group} <span className="font-normal text-surface-400">({filters.length})</span>
                </h3>
              )}
              <FilterTable filters={filters} />
            </div>
          ))}
        </div>
      )}

      <BulkActionBar />
    </div>
  );
}
