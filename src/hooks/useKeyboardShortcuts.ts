import { useEffect } from 'react';
import { useFilterStore } from '@/store/filterStore';
import { serializeToGmailXml } from '@/lib/xmlSerializer';

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isInput = document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA';
      const ctrl = e.ctrlKey || e.metaKey;

      // Ctrl+Z - Undo
      if (ctrl && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useFilterStore.temporal.getState().undo();
        return;
      }

      // Ctrl+Y or Ctrl+Shift+Z - Redo
      if ((ctrl && e.key === 'y') || (ctrl && e.key === 'z' && e.shiftKey)) {
        e.preventDefault();
        useFilterStore.temporal.getState().redo();
        return;
      }

      // Ctrl+S - Export
      if (ctrl && e.key === 's') {
        e.preventDefault();
        const { feedMeta, filters } = useFilterStore.getState();
        if (!feedMeta) return;
        const xml = serializeToGmailXml(feedMeta, filters);
        const blob = new Blob([xml], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mailFilters.xml';
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      if (isInput) return;

      // Ctrl+N - New filter
      if (ctrl && e.key === 'n') {
        e.preventDefault();
        useFilterStore.getState().setEditingFilterId('new');
        return;
      }

      // Escape - Close editor / deselect
      if (e.key === 'Escape') {
        const state = useFilterStore.getState();
        if (state.editingFilterId) {
          state.setEditingFilterId(null);
        } else if (state.selectedIds.size > 0) {
          state.deselectAll();
        }
        return;
      }

      // Delete/Backspace - Delete selected
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const state = useFilterStore.getState();
        if (state.selectedIds.size > 0) {
          e.preventDefault();
          state.deleteFilters([...state.selectedIds]);
        }
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);
}
