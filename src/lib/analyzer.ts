import type { GmailFilter, AnalysisIssue } from './types';
import { NOISE_KEYS } from './constants';

function fingerprint(obj: Record<string, string | undefined>, exclude?: Set<string>): string {
  return Object.entries(obj)
    .filter(([k, v]) => v !== undefined && !(exclude ?? NOISE_KEYS).has(k))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('|');
}

function conditionFingerprint(filter: GmailFilter): string {
  return fingerprint(filter.conditions as Record<string, string | undefined>, NOISE_KEYS);
}

function fullFingerprint(filter: GmailFilter): string {
  const c = fingerprint(filter.conditions as Record<string, string | undefined>, NOISE_KEYS);
  const a = fingerprint(filter.actions as Record<string, string | undefined>);
  return `${c}::${a}`;
}

export function analyzeFilters(filters: GmailFilter[]): AnalysisIssue[] {
  const issues: AnalysisIssue[] = [];
  let issueId = 0;

  // Exact duplicates
  const fullFpMap = new Map<string, GmailFilter[]>();
  for (const f of filters) {
    const fp = fullFingerprint(f);
    if (!fp.includes('::')) continue;
    const group = fullFpMap.get(fp) ?? [];
    group.push(f);
    fullFpMap.set(fp, group);
  }
  for (const [, group] of fullFpMap) {
    if (group.length > 1) {
      issues.push({
        id: `issue-${++issueId}`,
        severity: 'error',
        title: 'Exact duplicate filters',
        description: `${group.length} filters have identical conditions and actions.`,
        filterIds: group.map((f) => f.id),
      });
    }
  }

  // Same conditions, different actions
  const condFpMap = new Map<string, GmailFilter[]>();
  for (const f of filters) {
    const fp = conditionFingerprint(f);
    if (!fp) continue;
    const group = condFpMap.get(fp) ?? [];
    group.push(f);
    condFpMap.set(fp, group);
  }
  for (const [, group] of condFpMap) {
    if (group.length <= 1) continue;
    const uniqueActions = new Set(group.map((f) => fingerprint(f.actions as Record<string, string | undefined>)));
    if (uniqueActions.size > 1) {
      issues.push({
        id: `issue-${++issueId}`,
        severity: 'warning',
        title: 'Same conditions, different actions',
        description: `${group.length} filters match the same emails but apply different actions.`,
        filterIds: group.map((f) => f.id),
      });
    }
  }

  // Contradictory actions within a single filter
  for (const f of filters) {
    const contradictions: string[] = [];
    if (f.actions.shouldArchive === 'true' && f.actions.shouldTrash === 'true') {
      contradictions.push('Archive + Trash');
    }
    if (f.actions.shouldAlwaysMarkAsImportant === 'true' && f.actions.shouldNeverMarkAsImportant === 'true') {
      contradictions.push('Always Important + Never Important');
    }
    if (contradictions.length > 0) {
      issues.push({
        id: `issue-${++issueId}`,
        severity: 'error',
        title: 'Contradictory actions',
        description: `Filter has conflicting actions: ${contradictions.join(', ')}.`,
        filterIds: [f.id],
      });
    }
  }

  // No-action filters
  for (const f of filters) {
    const meaningfulActions = Object.entries(f.actions)
      .filter(([k, v]) => v !== undefined && !NOISE_KEYS.has(k));
    if (meaningfulActions.length === 0) {
      issues.push({
        id: `issue-${++issueId}`,
        severity: 'warning',
        title: 'Filter with no actions',
        description: 'This filter matches emails but doesn\'t do anything with them.',
        filterIds: [f.id],
      });
    }
  }

  // Orphaned labels (used by exactly one filter)
  const labelCounts = new Map<string, string[]>();
  for (const f of filters) {
    if (f.actions.label) {
      const ids = labelCounts.get(f.actions.label) ?? [];
      ids.push(f.id);
      labelCounts.set(f.actions.label, ids);
    }
  }
  for (const [label, ids] of labelCounts) {
    if (ids.length === 1) {
      issues.push({
        id: `issue-${++issueId}`,
        severity: 'info',
        title: 'Orphaned label',
        description: `Label "${label}" is only used by one filter.`,
        filterIds: ids,
      });
    }
  }

  // Overlapping conditions (domain wildcards vs specific addresses)
  const fromFilters = filters.filter((f) => f.conditions.from);
  for (let i = 0; i < fromFilters.length; i++) {
    for (let j = i + 1; j < fromFilters.length; j++) {
      const a = fromFilters[i]!;
      const b = fromFilters[j]!;
      if (isFromOverlap(a.conditions.from!, b.conditions.from!)) {
        issues.push({
          id: `issue-${++issueId}`,
          severity: 'info',
          title: 'Overlapping sender conditions',
          description: `"${a.conditions.from}" and "${b.conditions.from}" may match the same emails.`,
          filterIds: [a.id, b.id],
        });
      }
    }
  }

  return issues;
}

function isFromOverlap(a: string, b: string): boolean {
  const aDomains = extractDomains(a);
  const bDomains = extractDomains(b);

  for (const ad of aDomains) {
    for (const bd of bDomains) {
      if (ad === bd) continue;
      if (domainMatches(ad, bd) || domainMatches(bd, ad)) return true;
    }
  }
  return false;
}

function extractDomains(from: string): string[] {
  const parts = from.split(/\s+(?:OR)\s+|\s+/i);
  return parts
    .map((p) => {
      const match = p.match(/@([\w.*-]+)/);
      return match ? match[1]!.toLowerCase() : p.toLowerCase();
    })
    .filter(Boolean);
}

function domainMatches(pattern: string, specific: string): boolean {
  if (pattern === specific) return false;
  if (pattern.includes('*')) {
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    return regex.test(specific);
  }
  return specific.endsWith(pattern) || pattern.endsWith(specific);
}
