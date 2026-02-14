import { memo } from 'react';
import { motion } from 'framer-motion';
import { Copy, Edit2, Trash2 } from 'lucide-react';
import type { GmailFilter } from '@/lib/types';
import { Badge } from './common/Badge';
import { Tooltip } from './common/Tooltip';
import { getConditionSummary, getActiveActions } from '@/hooks/useFilters';
import { useFilterStore } from '@/store/filterStore';

interface FilterCardProps {
  filter: GmailFilter;
}

export const FilterCard = memo(function FilterCard({ filter }: FilterCardProps) {
  const selectedIds = useFilterStore((s) => s.selectedIds);
  const toggleSelected = useFilterStore((s) => s.toggleSelected);
  const setEditingFilterId = useFilterStore((s) => s.setEditingFilterId);
  const duplicateFilter = useFilterStore((s) => s.duplicateFilter);
  const deleteFilters = useFilterStore((s) => s.deleteFilters);

  const isSelected = selectedIds.has(filter.id);
  const summary = getConditionSummary(filter);
  const actions = getActiveActions(filter);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`group relative rounded-xl border bg-white p-4 transition-shadow hover:shadow-md dark:bg-surface-900 ${
        isSelected ? 'border-primary-500 ring-1 ring-primary-500' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleSelected(filter.id)}
          className="mt-1 h-4 w-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate" title={summary}>
            {summary || <span className="text-surface-400 italic">No conditions</span>}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {actions.map(({ key, value }) => (
              <Badge key={key} actionKey={key} value={value} />
            ))}
            {actions.length === 0 && (
              <span className="text-xs text-surface-400 italic">No actions</span>
            )}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Tooltip content="Edit">
            <button onClick={() => setEditingFilterId(filter.id)} className="rounded-md p-1.5 text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:hover:bg-surface-800 cursor-pointer">
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
          <Tooltip content="Duplicate">
            <button onClick={() => duplicateFilter(filter.id)} className="rounded-md p-1.5 text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:hover:bg-surface-800 cursor-pointer">
              <Copy className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
          <Tooltip content="Delete">
            <button onClick={() => deleteFilters([filter.id])} className="rounded-md p-1.5 text-surface-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 cursor-pointer">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
        </div>
      </div>
    </motion.div>
  );
});
