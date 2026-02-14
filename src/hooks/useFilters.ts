import { useMemo } from 'react';
import { useFilterStore } from '@/store/filterStore';
import type { GmailFilter, GroupBy } from '@/lib/types';
import { NOISE_KEYS } from '@/lib/constants';

function matchesSearch(filter: GmailFilter, query: string): boolean {
  const q = query.toLowerCase();
  const { conditions, actions } = filter;

  const fields = [
    conditions.from, conditions.to, conditions.subject,
    conditions.hasTheWord, conditions.doesNotHaveTheWord,
    actions.label, actions.forwardTo,
  ];

  return fields.some((f) => f?.toLowerCase().includes(q));
}

function getGroupKey(filter: GmailFilter, groupBy: GroupBy): string {
  switch (groupBy) {
    case 'label':
      return filter.actions.label || 'No Label';
    case 'action': {
      const activeActions = Object.entries(filter.actions)
        .filter(([k, v]) => v && k !== 'label' && k !== 'forwardTo' && k !== 'smartLabelToApply')
        .map(([k]) => k)
        .sort()
        .join(', ');
      return activeActions || 'No Actions';
    }
    case 'sender':
      return filter.conditions.from || 'No Sender';
    default:
      return 'all';
  }
}

export function getConditionSummary(filter: GmailFilter): string {
  const parts: string[] = [];
  const c = filter.conditions;
  if (c.from) parts.push(`From: ${c.from}`);
  if (c.to) parts.push(`To: ${c.to}`);
  if (c.subject) parts.push(`Subject: ${c.subject}`);
  if (c.hasTheWord) parts.push(`Has: ${c.hasTheWord}`);
  if (c.doesNotHaveTheWord) parts.push(`Not: ${c.doesNotHaveTheWord}`);
  if (c.hasAttachment) parts.push('Has attachment');
  return parts.join(' | ');
}

export function getActiveActions(filter: GmailFilter): Array<{ key: string; value: string }> {
  return Object.entries(filter.actions)
    .filter(([k, v]) => v !== undefined && !NOISE_KEYS.has(k))
    .map(([key, value]) => ({ key, value: value! }));
}

export function useFilteredFilters() {
  const filters = useFilterStore((s) => s.filters);
  const searchQuery = useFilterStore((s) => s.searchQuery);
  const groupBy = useFilterStore((s) => s.groupBy);

  const filtered = useMemo(() => {
    if (!searchQuery) return filters;
    return filters.filter((f) => matchesSearch(f, searchQuery));
  }, [filters, searchQuery]);

  const grouped = useMemo(() => {
    if (groupBy === 'none') return { all: filtered };
    const groups: Record<string, GmailFilter[]> = {};
    for (const filter of filtered) {
      const key = getGroupKey(filter, groupBy);
      if (!groups[key]) groups[key] = [];
      groups[key].push(filter);
    }
    return Object.fromEntries(
      Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))
    );
  }, [filtered, groupBy]);

  return { filtered, grouped, total: filters.length, matchCount: filtered.length };
}
