import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Tag, Archive, X } from 'lucide-react';
import { Button } from './common/Button';
import { ConfirmDialog } from './common/ConfirmDialog';
import { useFilterStore } from '@/store/filterStore';

export function BulkActionBar() {
  const selectedIds = useFilterStore((s) => s.selectedIds);
  const deselectAll = useFilterStore((s) => s.deselectAll);
  const deleteFilters = useFilterStore((s) => s.deleteFilters);
  const bulkSetLabel = useFilterStore((s) => s.bulkSetLabel);
  const bulkToggleAction = useFilterStore((s) => s.bulkToggleAction);
  const [showConfirm, setShowConfirm] = useState(false);
  const [labelInput, setLabelInput] = useState('');
  const [showLabelInput, setShowLabelInput] = useState(false);

  const count = selectedIds.size;
  if (count === 0) return null;

  const ids = [...selectedIds];

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-xl dark:bg-surface-800 dark:border-surface-600"
        >
          <span className="text-sm font-medium">{count} selected</span>
          <div className="h-4 w-px bg-surface-200 dark:bg-surface-600" />

          {showLabelInput ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
                placeholder="Label name"
                className="w-36 rounded-md border px-2 py-1 text-sm dark:bg-surface-700 dark:border-surface-600"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && labelInput) {
                    bulkSetLabel(ids, labelInput);
                    setShowLabelInput(false);
                    setLabelInput('');
                  }
                  if (e.key === 'Escape') setShowLabelInput(false);
                }}
              />
              <Button size="sm" variant="primary" onClick={() => { bulkSetLabel(ids, labelInput); setShowLabelInput(false); setLabelInput(''); }} disabled={!labelInput}>
                Apply
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setShowLabelInput(true)}>
              <Tag className="h-3.5 w-3.5" /> Label
            </Button>
          )}

          <Button size="sm" variant="ghost" onClick={() => bulkToggleAction(ids, 'shouldArchive', 'true')}>
            <Archive className="h-3.5 w-3.5" /> Archive
          </Button>

          <Button size="sm" variant="danger" onClick={() => setShowConfirm(true)}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>

          <button onClick={deselectAll} className="ml-1 rounded-md p-1 text-surface-400 hover:text-surface-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      </AnimatePresence>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => deleteFilters(ids)}
        title="Delete filters"
        message={`Are you sure you want to delete ${count} filter${count > 1 ? 's' : ''}? This cannot be undone.`}
      />
    </>
  );
}
