import { Filter } from 'lucide-react';
import { DropZone } from './common/DropZone';

interface EmptyStateProps {
  onFile: (content: string) => void;
}

export function EmptyState({ onFile }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
      <div className="flex flex-col items-center gap-3">
        <div className="rounded-2xl bg-primary-100 p-4 dark:bg-primary-900/30">
          <Filter className="h-10 w-10 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Gmail Filter Studio</h1>
        <p className="max-w-md text-center text-sm text-surface-500 dark:text-surface-400">
          Import your Gmail filter export to view, edit, analyze, and export your filters visually.
        </p>
      </div>

      <div className="w-full max-w-md">
        <DropZone onFile={onFile} />
      </div>

      <div className="max-w-md rounded-lg bg-surface-50 p-4 dark:bg-surface-800/50">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 mb-2">How to export</h3>
        <ol className="space-y-1.5 text-sm text-surface-600 dark:text-surface-400 list-decimal list-inside">
          <li>Open Gmail Settings (gear icon)</li>
          <li>Go to "Filters and Blocked Addresses"</li>
          <li>Select filters and click "Export"</li>
          <li>Drop the XML file here</li>
        </ol>
      </div>
    </div>
  );
}
