import { LayoutGrid, List, Plus, ChevronDown } from 'lucide-react';
import { Button } from './common/Button';
import { SearchInput } from './common/SearchInput';
import { useFilterStore } from '@/store/filterStore';
import type { GroupBy } from '@/lib/types';

const GROUP_OPTIONS: { value: GroupBy; label: string }[] = [
  { value: 'none', label: 'No grouping' },
  { value: 'label', label: 'By label' },
  { value: 'action', label: 'By action' },
  { value: 'sender', label: 'By sender' },
];

export function Toolbar() {
  const searchQuery = useFilterStore((s) => s.searchQuery);
  const setSearchQuery = useFilterStore((s) => s.setSearchQuery);
  const viewMode = useFilterStore((s) => s.viewMode);
  const setViewMode = useFilterStore((s) => s.setViewMode);
  const groupBy = useFilterStore((s) => s.groupBy);
  const setGroupBy = useFilterStore((s) => s.setGroupBy);
  const setEditingFilterId = useFilterStore((s) => s.setEditingFilterId);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-64">
        <SearchInput value={searchQuery} onChange={setSearchQuery} />
      </div>

      <div className="relative">
        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value as GroupBy)}
          className="appearance-none rounded-lg border bg-white py-2 pl-3 pr-8 text-sm dark:bg-surface-800 dark:border-surface-600 cursor-pointer"
        >
          {GROUP_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
      </div>

      <div className="flex rounded-lg border dark:border-surface-600">
        <button
          onClick={() => setViewMode('card')}
          className={`p-2 ${viewMode === 'card' ? 'bg-surface-100 dark:bg-surface-700 text-primary-600' : 'text-surface-400 hover:text-surface-600'} cursor-pointer rounded-l-lg`}
          aria-label="Card view"
        >
          <LayoutGrid className="h-4 w-4" />
        </button>
        <button
          onClick={() => setViewMode('table')}
          className={`p-2 ${viewMode === 'table' ? 'bg-surface-100 dark:bg-surface-700 text-primary-600' : 'text-surface-400 hover:text-surface-600'} cursor-pointer rounded-r-lg`}
          aria-label="Table view"
        >
          <List className="h-4 w-4" />
        </button>
      </div>

      <div className="ml-auto">
        <Button variant="primary" size="sm" onClick={() => setEditingFilterId('new')}>
          <Plus className="h-4 w-4" />
          New Filter
        </Button>
      </div>
    </div>
  );
}
