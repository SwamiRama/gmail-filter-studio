import { useMemo } from 'react';
import { useFilterStore } from '@/store/filterStore';
import { ACTION_LABELS, NOISE_KEYS } from '@/lib/constants';

export function useStatistics() {
  const filters = useFilterStore((s) => s.filters);

  return useMemo(() => {
    if (filters.length === 0) return null;

    const labelCounts = new Map<string, number>();
    const actionCounts = new Map<string, number>();
    const senderCounts = new Map<string, number>();

    for (const f of filters) {
      // Labels
      if (f.actions.label) {
        labelCounts.set(f.actions.label, (labelCounts.get(f.actions.label) ?? 0) + 1);
      }

      // Actions
      for (const [key, value] of Object.entries(f.actions)) {
        if (value && key !== 'label' && key !== 'forwardTo' && key !== 'smartLabelToApply' && !NOISE_KEYS.has(key)) {
          const label = ACTION_LABELS[key] ?? key;
          actionCounts.set(label, (actionCounts.get(label) ?? 0) + 1);
        }
      }

      // Senders
      if (f.conditions.from) {
        const from = f.conditions.from.length > 40 ? f.conditions.from.slice(0, 40) + '...' : f.conditions.from;
        senderCounts.set(from, (senderCounts.get(from) ?? 0) + 1);
      }
    }

    const toChartData = (map: Map<string, number>) =>
      [...map.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([name, value]) => ({ name, value }));

    return {
      labels: toChartData(labelCounts),
      actions: toChartData(actionCounts),
      senders: toChartData(senderCounts).slice(0, 15),
      totalFilters: filters.length,
      filtersWithLabel: filters.filter((f) => f.actions.label).length,
      filtersWithForward: filters.filter((f) => f.actions.forwardTo).length,
      uniqueLabels: labelCounts.size,
    };
  }, [filters]);
}
