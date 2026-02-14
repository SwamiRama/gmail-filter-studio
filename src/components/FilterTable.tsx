import { memo } from 'react';
import { Copy, Edit2, Trash2 } from 'lucide-react';
import type { GmailFilter } from '@/lib/types';
import { Badge } from './common/Badge';
import { getActiveActions } from '@/hooks/useFilters';
import { useFilterStore } from '@/store/filterStore';
import { CONDITION_LABELS } from '@/lib/constants';

interface FilterRowProps {
  filter: GmailFilter;
}

const FilterRow = memo(function FilterRow({ filter }: FilterRowProps) {
  const selectedIds = useFilterStore((s) => s.selectedIds);
  const toggleSelected = useFilterStore((s) => s.toggleSelected);
  const setEditingFilterId = useFilterStore((s) => s.setEditingFilterId);
  const duplicateFilter = useFilterStore((s) => s.duplicateFilter);
  const deleteFilters = useFilterStore((s) => s.deleteFilters);

  const isSelected = selectedIds.has(filter.id);
  const actions = getActiveActions(filter);
  const c = filter.conditions;

  return (
    <tr className={`group border-b hover:bg-surface-50 dark:hover:bg-surface-800/50 ${isSelected ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}>
      <td className="w-10 px-3 py-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleSelected(filter.id)}
          className="h-4 w-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
        />
      </td>
      <td className="px-3 py-3 text-sm max-w-[200px] truncate">{c.from || '-'}</td>
      <td className="px-3 py-3 text-sm max-w-[150px] truncate">{c.to || '-'}</td>
      <td className="px-3 py-3 text-sm max-w-[150px] truncate">{c.subject || '-'}</td>
      <td className="px-3 py-3 text-sm max-w-[150px] truncate">{c.hasTheWord || '-'}</td>
      <td className="px-3 py-3">
        <div className="flex flex-wrap gap-1">
          {actions.map(({ key, value }) => (
            <Badge key={key} actionKey={key} value={value} />
          ))}
        </div>
      </td>
      <td className="px-3 py-3">
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button onClick={() => setEditingFilterId(filter.id)} className="rounded-md p-1 text-surface-400 hover:text-surface-600 cursor-pointer">
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => duplicateFilter(filter.id)} className="rounded-md p-1 text-surface-400 hover:text-surface-600 cursor-pointer">
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => deleteFilters([filter.id])} className="rounded-md p-1 text-surface-400 hover:text-red-600 cursor-pointer">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
});

interface FilterTableProps {
  filters: GmailFilter[];
}

export function FilterTable({ filters }: FilterTableProps) {
  const headers = [
    { key: 'select', label: '' },
    { key: 'from', label: CONDITION_LABELS.from },
    { key: 'to', label: CONDITION_LABELS.to },
    { key: 'subject', label: CONDITION_LABELS.subject },
    { key: 'hasTheWord', label: CONDITION_LABELS.hasTheWord },
    { key: 'actions', label: 'Actions' },
    { key: 'ops', label: '' },
  ];

  return (
    <div className="overflow-x-auto rounded-xl border dark:border-surface-700">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b bg-surface-50 dark:bg-surface-800/50">
            {headers.map((h) => (
              <th key={h.key} className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-surface-500">
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filters.map((filter) => (
            <FilterRow key={filter.id} filter={filter} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
