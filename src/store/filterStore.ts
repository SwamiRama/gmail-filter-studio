import { create } from 'zustand';
import { temporal } from 'zundo';
import type { FeedMeta, GmailFilter, GroupBy, ViewMode, ActiveTab } from '@/lib/types';

interface FilterState {
  feedMeta: FeedMeta | null;
  filters: GmailFilter[];
  selectedIds: Set<string>;
  searchQuery: string;
  groupBy: GroupBy;
  viewMode: ViewMode;
  activeTab: ActiveTab;
  editingFilterId: string | null;
  isDarkMode: boolean;

  setFilters: (feedMeta: FeedMeta, filters: GmailFilter[]) => void;
  addFilter: (filter: GmailFilter) => void;
  updateFilter: (id: string, updates: Partial<Pick<GmailFilter, 'conditions' | 'actions'>>) => void;
  deleteFilters: (ids: string[]) => void;
  duplicateFilter: (id: string) => void;
  setSelectedIds: (ids: Set<string>) => void;
  toggleSelected: (id: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  setSearchQuery: (query: string) => void;
  setGroupBy: (groupBy: GroupBy) => void;
  setViewMode: (viewMode: ViewMode) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setEditingFilterId: (id: string | null) => void;
  toggleDarkMode: () => void;
  bulkSetLabel: (ids: string[], label: string) => void;
  bulkToggleAction: (ids: string[], action: string, value: 'true' | undefined) => void;
}

export const useFilterStore = create<FilterState>()(
  temporal(
    (set, get) => ({
      feedMeta: null,
      filters: [],
      selectedIds: new Set<string>(),
      searchQuery: '',
      groupBy: 'none',
      viewMode: 'card',
      activeTab: 'dashboard',
      editingFilterId: null,
      isDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,

      setFilters: (feedMeta, filters) => set({ feedMeta, filters, selectedIds: new Set() }),

      addFilter: (filter) => set((state) => ({ filters: [...state.filters, filter] })),

      updateFilter: (id, updates) => set((state) => ({
        filters: state.filters.map((f) =>
          f.id === id
            ? { ...f, ...updates.conditions ? { conditions: { ...f.conditions, ...updates.conditions } } : {}, ...updates.actions ? { actions: { ...f.actions, ...updates.actions } } : {} }
            : f
        ),
      })),

      deleteFilters: (ids) => {
        const idSet = new Set(ids);
        set((state) => ({
          filters: state.filters.filter((f) => !idSet.has(f.id)),
          selectedIds: new Set([...state.selectedIds].filter((id) => !idSet.has(id))),
        }));
      },

      duplicateFilter: (id) => {
        const filter = get().filters.find((f) => f.id === id);
        if (!filter) return;
        const newFilter: GmailFilter = {
          ...filter,
          id: crypto.randomUUID(),
          originalId: undefined,
          conditions: { ...filter.conditions },
          actions: { ...filter.actions },
        };
        set((state) => ({ filters: [...state.filters, newFilter] }));
      },

      setSelectedIds: (ids) => set({ selectedIds: ids }),
      toggleSelected: (id) => set((state) => {
        const next = new Set(state.selectedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return { selectedIds: next };
      }),
      selectAll: () => set((state) => ({ selectedIds: new Set(state.filters.map((f) => f.id)) })),
      deselectAll: () => set({ selectedIds: new Set() }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setGroupBy: (groupBy) => set({ groupBy }),
      setViewMode: (viewMode) => set({ viewMode }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setEditingFilterId: (id) => set({ editingFilterId: id }),
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      bulkSetLabel: (ids, label) => {
        const idSet = new Set(ids);
        set((state) => ({
          filters: state.filters.map((f) =>
            idSet.has(f.id) ? { ...f, actions: { ...f.actions, label } } : f
          ),
        }));
      },

      bulkToggleAction: (ids, action, value) => {
        const idSet = new Set(ids);
        set((state) => ({
          filters: state.filters.map((f) =>
            idSet.has(f.id) ? { ...f, actions: { ...f.actions, [action]: value } } : f
          ),
        }));
      },
    }),
    {
      limit: 50,
      partialize: (state) => ({
        filters: state.filters,
        feedMeta: state.feedMeta,
      }),
    }
  )
);
