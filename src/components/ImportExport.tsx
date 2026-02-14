import { useCallback, useState } from 'react';
import { Download, Upload, AlertCircle } from 'lucide-react';
import { Button } from './common/Button';
import { useFilterStore } from '@/store/filterStore';
import { parseGmailXml } from '@/lib/xmlParser';
import { serializeToGmailXml } from '@/lib/xmlSerializer';

export function ImportButton() {
  const setFilters = useFilterStore((s) => s.setFilters);
  const [error, setError] = useState<string | null>(null);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xml';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const text = ev.target?.result as string;
          const { feedMeta, filters } = parseGmailXml(text);
          setFilters(feedMeta, filters);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to parse XML');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [setFilters]);

  return (
    <>
      <Button variant="secondary" size="sm" onClick={handleImport}>
        <Upload className="h-4 w-4" />
        Import
      </Button>
      {error && (
        <div className="absolute top-full right-0 mt-2 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </div>
      )}
    </>
  );
}

export function ExportButton() {
  const feedMeta = useFilterStore((s) => s.feedMeta);
  const filters = useFilterStore((s) => s.filters);

  const handleExport = useCallback(() => {
    if (!feedMeta) return;
    const xml = serializeToGmailXml(feedMeta, filters);
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mailFilters.xml';
    a.click();
    URL.revokeObjectURL(url);
  }, [feedMeta, filters]);

  return (
    <Button variant="primary" size="sm" onClick={handleExport} disabled={!feedMeta}>
      <Download className="h-4 w-4" />
      Export
    </Button>
  );
}
