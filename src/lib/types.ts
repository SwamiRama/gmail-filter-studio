export interface FeedMeta {
  title: string;
  id: string;
  updated: string;
  authorName: string;
  authorEmail: string;
}

export interface FilterConditions {
  from?: string;
  to?: string;
  subject?: string;
  hasTheWord?: string;
  doesNotHaveTheWord?: string;
  hasAttachment?: 'true';
  size?: string;
  sizeOperator?: string;
  sizeUnit?: string;
}

export interface FilterActions {
  label?: string;
  shouldMarkAsRead?: 'true';
  shouldArchive?: 'true';
  shouldTrash?: 'true';
  shouldStar?: 'true';
  shouldNeverSpam?: 'true';
  shouldAlwaysMarkAsImportant?: 'true';
  shouldNeverMarkAsImportant?: 'true';
  forwardTo?: string;
  smartLabelToApply?: string;
}

export interface GmailFilter {
  id: string;
  originalId?: string;
  updated: string;
  conditions: FilterConditions;
  actions: FilterActions;
}

export type Severity = 'error' | 'warning' | 'info';

export interface AnalysisIssue {
  id: string;
  severity: Severity;
  title: string;
  description: string;
  filterIds: string[];
}

export type GroupBy = 'none' | 'label' | 'action' | 'sender';
export type ViewMode = 'card' | 'table';
export type ActiveTab = 'dashboard' | 'analysis' | 'statistics';
