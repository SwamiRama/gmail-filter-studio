import { AlertTriangle, AlertCircle, Info, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useAnalysis } from '@/hooks/useAnalysis';
import { useFilterStore } from '@/store/filterStore';
import { getConditionSummary } from '@/hooks/useFilters';
import type { Severity } from '@/lib/types';

const severityConfig: Record<Severity, { icon: typeof AlertCircle; color: string; bg: string }> = {
  error: { icon: AlertCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
  warning: { icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' },
  info: { icon: Info, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' },
};

export function AnalysisPanel() {
  const { issues, errorCount, warningCount, infoCount } = useAnalysis();
  const filters = useFilterStore((s) => s.filters);
  const setEditingFilterId = useFilterStore((s) => s.setEditingFilterId);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (filters.length === 0) {
    return <div className="text-center text-sm text-surface-500 py-12">Import filters to see analysis results.</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        {errorCount > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 dark:bg-red-900/20 dark:text-red-300">
            <AlertCircle className="h-4 w-4" /> {errorCount} error{errorCount > 1 ? 's' : ''}
          </div>
        )}
        {warningCount > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" /> {warningCount} warning{warningCount > 1 ? 's' : ''}
          </div>
        )}
        {infoCount > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
            <Info className="h-4 w-4" /> {infoCount} info
          </div>
        )}
        {issues.length === 0 && (
          <div className="text-sm text-green-600 dark:text-green-400 font-medium">No issues found</div>
        )}
      </div>

      <AnimatePresence>
        {issues.map((issue) => {
          const config = severityConfig[issue.severity];
          const Icon = config.icon;
          const isExpanded = expandedId === issue.id;
          const affectedFilters = issue.filterIds.map((id) => filters.find((f) => f.id === id)).filter(Boolean);

          return (
            <motion.div
              key={issue.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl border p-4 ${config.bg}`}
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : issue.id)}
                className="flex w-full items-start gap-3 text-left cursor-pointer"
              >
                <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${config.color}`} />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold">{issue.title}</h4>
                  <p className="text-xs text-surface-600 dark:text-surface-400 mt-0.5">{issue.description}</p>
                </div>
                <ChevronRight className={`h-4 w-4 shrink-0 text-surface-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>

              {isExpanded && affectedFilters.length > 0 && (
                <div className="mt-3 ml-8 space-y-1.5">
                  {affectedFilters.map((f) => f && (
                    <button
                      key={f.id}
                      onClick={() => setEditingFilterId(f.id)}
                      className="block w-full text-left rounded-md px-3 py-1.5 text-xs hover:bg-white/50 dark:hover:bg-surface-800/50 cursor-pointer truncate"
                    >
                      {getConditionSummary(f) || 'No conditions'}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
