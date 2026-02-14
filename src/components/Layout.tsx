import { useCallback } from 'react';
import { Filter, Moon, Sun, Undo2, Redo2 } from 'lucide-react';
import { ImportButton, ExportButton } from './ImportExport';
import { useFilterStore } from '@/store/filterStore';
import { Tooltip } from './common/Tooltip';
import type { ActiveTab } from '@/lib/types';

const tabs: { key: ActiveTab; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'analysis', label: 'Analysis' },
  { key: 'statistics', label: 'Statistics' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const isDarkMode = useFilterStore((s) => s.isDarkMode);
  const toggleDarkMode = useFilterStore((s) => s.toggleDarkMode);
  const activeTab = useFilterStore((s) => s.activeTab);
  const setActiveTab = useFilterStore((s) => s.setActiveTab);
  const filters = useFilterStore((s) => s.filters);

  const handleUndo = useCallback(() => useFilterStore.temporal.getState().undo(), []);
  const handleRedo = useCallback(() => useFilterStore.temporal.getState().redo(), []);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-white/80 backdrop-blur-sm dark:bg-surface-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-600 p-1.5">
              <Filter className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-base font-bold tracking-tight">Gmail Filter Studio</h1>
          </div>

          <div className="flex items-center gap-2">
            {filters.length > 0 && (
              <>
                <Tooltip content="Undo (Ctrl+Z)">
                  <button onClick={handleUndo} className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 cursor-pointer">
                    <Undo2 className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip content="Redo (Ctrl+Y)">
                  <button onClick={handleRedo} className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 cursor-pointer">
                    <Redo2 className="h-4 w-4" />
                  </button>
                </Tooltip>
                <div className="mx-1 h-4 w-px bg-surface-200 dark:bg-surface-700" />
              </>
            )}

            <div className="relative flex items-center gap-2">
              <ImportButton />
              <ExportButton />
            </div>

            <div className="mx-1 h-4 w-px bg-surface-200 dark:bg-surface-700" />

            <Tooltip content={isDarkMode ? 'Light mode' : 'Dark mode'}>
              <button onClick={toggleDarkMode} className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 cursor-pointer">
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </Tooltip>
          </div>
        </div>

        {filters.length > 0 && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <nav className="flex gap-1 -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
                    activeTab === tab.key
                      ? 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400'
                      : 'border-transparent text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
