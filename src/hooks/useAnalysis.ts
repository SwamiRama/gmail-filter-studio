import { useMemo } from 'react';
import { useFilterStore } from '@/store/filterStore';
import { analyzeFilters } from '@/lib/analyzer';

export function useAnalysis() {
  const filters = useFilterStore((s) => s.filters);

  return useMemo(() => {
    if (filters.length === 0) return { issues: [], errorCount: 0, warningCount: 0, infoCount: 0 };
    const issues = analyzeFilters(filters);
    return {
      issues,
      errorCount: issues.filter((i) => i.severity === 'error').length,
      warningCount: issues.filter((i) => i.severity === 'warning').length,
      infoCount: issues.filter((i) => i.severity === 'info').length,
    };
  }, [filters]);
}
