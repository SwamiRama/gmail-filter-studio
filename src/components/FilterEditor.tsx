import { useState, useEffect } from 'react';
import { Modal } from './common/Modal';
import { Button } from './common/Button';
import { Toggle } from './common/Toggle';
import { useFilterStore } from '@/store/filterStore';
import type { FilterConditions, FilterActions, GmailFilter } from '@/lib/types';
import { ACTION_LABELS, CONDITION_LABELS } from '@/lib/constants';

const emptyConditions: FilterConditions = {};
const emptyActions: FilterActions = {};

export function FilterEditor() {
  const editingFilterId = useFilterStore((s) => s.editingFilterId);
  const filters = useFilterStore((s) => s.filters);
  const addFilter = useFilterStore((s) => s.addFilter);
  const updateFilter = useFilterStore((s) => s.updateFilter);
  const setEditingFilterId = useFilterStore((s) => s.setEditingFilterId);
  const feedMeta = useFilterStore((s) => s.feedMeta);

  const isNew = editingFilterId === 'new';
  const existingFilter = !isNew ? filters.find((f) => f.id === editingFilterId) : null;

  const [conditions, setConditions] = useState<FilterConditions>(emptyConditions);
  const [actions, setActions] = useState<FilterActions>(emptyActions);

  useEffect(() => {
    if (existingFilter) {
      setConditions({ ...existingFilter.conditions });
      setActions({ ...existingFilter.actions });
    } else {
      setConditions({ ...emptyConditions });
      setActions({ ...emptyActions });
    }
  }, [existingFilter]);

  const handleSave = () => {
    const cleanConditions = Object.fromEntries(
      Object.entries(conditions).filter(([, v]) => v !== undefined && v !== '')
    ) as FilterConditions;
    const cleanActions = Object.fromEntries(
      Object.entries(actions).filter(([, v]) => v !== undefined && v !== '')
    ) as FilterActions;

    if (isNew) {
      const newFilter: GmailFilter = {
        id: crypto.randomUUID(),
        updated: new Date().toISOString(),
        conditions: cleanConditions,
        actions: cleanActions,
      };
      if (feedMeta) {
        addFilter(newFilter);
      } else {
        useFilterStore.getState().setFilters(
          { title: 'Mail Filters', id: '', updated: new Date().toISOString(), authorName: '', authorEmail: '' },
          [newFilter]
        );
      }
    } else if (editingFilterId) {
      updateFilter(editingFilterId, { conditions: cleanConditions, actions: cleanActions });
    }
    setEditingFilterId(null);
  };

  const updateCondition = (key: keyof FilterConditions, value: string) => {
    setConditions((prev) => ({ ...prev, [key]: value || undefined }));
  };

  const updateAction = (key: keyof FilterActions, value: string | 'true' | undefined) => {
    setActions((prev) => ({ ...prev, [key]: value || undefined }));
  };

  const textConditions: (keyof FilterConditions)[] = ['from', 'to', 'subject', 'hasTheWord', 'doesNotHaveTheWord'];
  const booleanActions: (keyof FilterActions)[] = [
    'shouldMarkAsRead', 'shouldArchive', 'shouldTrash', 'shouldStar',
    'shouldNeverSpam', 'shouldAlwaysMarkAsImportant', 'shouldNeverMarkAsImportant',
  ];

  return (
    <Modal
      isOpen={editingFilterId !== null}
      onClose={() => setEditingFilterId(null)}
      title={isNew ? 'New Filter' : 'Edit Filter'}
    >
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-surface-600 dark:text-surface-400 mb-3">Conditions</h3>
          <div className="space-y-3">
            {textConditions.map((key) => (
              <div key={key}>
                <label className="block text-xs font-medium text-surface-500 mb-1">{CONDITION_LABELS[key] ?? key}</label>
                <input
                  type="text"
                  value={conditions[key] ?? ''}
                  onChange={(e) => updateCondition(key, e.target.value)}
                  className="w-full rounded-lg border bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-surface-800 dark:border-surface-600"
                  placeholder={`e.g. ${key === 'from' ? 'user@example.com' : key === 'subject' ? 'Newsletter' : '...'}`}
                />
              </div>
            ))}
            <Toggle
              label="Has attachment"
              checked={conditions.hasAttachment === 'true'}
              onChange={(v) => updateCondition('hasAttachment', v ? 'true' : '')}
            />
          </div>
        </div>

        <div className="border-t pt-6 dark:border-surface-700">
          <h3 className="text-sm font-semibold text-surface-600 dark:text-surface-400 mb-3">Actions</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1">Label</label>
              <input
                type="text"
                value={actions.label ?? ''}
                onChange={(e) => updateAction('label', e.target.value)}
                className="w-full rounded-lg border bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-surface-800 dark:border-surface-600"
                placeholder="e.g. Notifications"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-500 mb-1">Forward to</label>
              <input
                type="text"
                value={actions.forwardTo ?? ''}
                onChange={(e) => updateAction('forwardTo', e.target.value)}
                className="w-full rounded-lg border bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-surface-800 dark:border-surface-600"
                placeholder="e.g. other@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              {booleanActions.map((key) => (
                <Toggle
                  key={key}
                  label={ACTION_LABELS[key] ?? key}
                  checked={actions[key] === 'true'}
                  onChange={(v) => updateAction(key, v ? 'true' : undefined)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t pt-4 dark:border-surface-700">
          <Button variant="secondary" onClick={() => setEditingFilterId(null)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>{isNew ? 'Create' : 'Save'}</Button>
        </div>
      </div>
    </Modal>
  );
}
