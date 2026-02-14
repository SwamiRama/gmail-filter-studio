import { useCallback } from 'react';
import { Layout } from './components/Layout';
import { EmptyState } from './components/EmptyState';
import { Dashboard } from './components/Dashboard';
import { AnalysisPanel } from './components/AnalysisPanel';
import { StatisticsPanel } from './components/StatisticsPanel';
import { FilterEditor } from './components/FilterEditor';
import { useFilterStore } from './store/filterStore';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { parseGmailXml } from './lib/xmlParser';

function AppContent() {
  const filters = useFilterStore((s) => s.filters);
  const activeTab = useFilterStore((s) => s.activeTab);
  const setFilters = useFilterStore((s) => s.setFilters);

  const handleFile = useCallback((content: string) => {
    try {
      const { feedMeta, filters } = parseGmailXml(content);
      setFilters(feedMeta, filters);
    } catch (err) {
      console.error('Failed to parse XML:', err);
    }
  }, [setFilters]);

  if (filters.length === 0) {
    return <EmptyState onFile={handleFile} />;
  }

  switch (activeTab) {
    case 'analysis':
      return <AnalysisPanel />;
    case 'statistics':
      return <StatisticsPanel />;
    default:
      return <Dashboard />;
  }
}

export default function App() {
  useTheme();
  useKeyboardShortcuts();

  return (
    <Layout>
      <AppContent />
      <FilterEditor />
    </Layout>
  );
}
