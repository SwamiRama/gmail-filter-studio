export const CONDITION_KEYS = [
  'from', 'to', 'subject', 'hasTheWord', 'doesNotHaveTheWord',
  'hasAttachment', 'size', 'sizeOperator', 'sizeUnit',
] as const;

export const ACTION_KEYS = [
  'label', 'shouldMarkAsRead', 'shouldArchive', 'shouldTrash',
  'shouldStar', 'shouldNeverSpam', 'shouldAlwaysMarkAsImportant',
  'shouldNeverMarkAsImportant', 'forwardTo', 'smartLabelToApply',
] as const;

export const NOISE_KEYS = new Set(['sizeOperator', 'sizeUnit']);

export const ACTION_LABELS: Record<string, string> = {
  shouldMarkAsRead: 'Mark as Read',
  shouldArchive: 'Archive',
  shouldTrash: 'Trash',
  shouldStar: 'Star',
  shouldNeverSpam: 'Never Spam',
  shouldAlwaysMarkAsImportant: 'Always Important',
  shouldNeverMarkAsImportant: 'Never Important',
};

export const ACTION_BADGE_COLORS: Record<string, { bg: string; text: string; darkBg: string; darkText: string }> = {
  label: { bg: 'bg-purple-100', text: 'text-purple-700', darkBg: 'dark:bg-purple-900/30', darkText: 'dark:text-purple-300' },
  shouldMarkAsRead: { bg: 'bg-blue-100', text: 'text-blue-700', darkBg: 'dark:bg-blue-900/30', darkText: 'dark:text-blue-300' },
  shouldArchive: { bg: 'bg-amber-100', text: 'text-amber-700', darkBg: 'dark:bg-amber-900/30', darkText: 'dark:text-amber-300' },
  shouldTrash: { bg: 'bg-red-100', text: 'text-red-700', darkBg: 'dark:bg-red-900/30', darkText: 'dark:text-red-300' },
  shouldStar: { bg: 'bg-yellow-100', text: 'text-yellow-700', darkBg: 'dark:bg-yellow-900/30', darkText: 'dark:text-yellow-300' },
  shouldNeverSpam: { bg: 'bg-green-100', text: 'text-green-700', darkBg: 'dark:bg-green-900/30', darkText: 'dark:text-green-300' },
  shouldAlwaysMarkAsImportant: { bg: 'bg-orange-100', text: 'text-orange-700', darkBg: 'dark:bg-orange-900/30', darkText: 'dark:text-orange-300' },
  shouldNeverMarkAsImportant: { bg: 'bg-gray-100', text: 'text-gray-700', darkBg: 'dark:bg-gray-900/30', darkText: 'dark:text-gray-300' },
  forwardTo: { bg: 'bg-cyan-100', text: 'text-cyan-700', darkBg: 'dark:bg-cyan-900/30', darkText: 'dark:text-cyan-300' },
  smartLabelToApply: { bg: 'bg-indigo-100', text: 'text-indigo-700', darkBg: 'dark:bg-indigo-900/30', darkText: 'dark:text-indigo-300' },
};

export const CONDITION_LABELS: Record<string, string> = {
  from: 'From',
  to: 'To',
  subject: 'Subject',
  hasTheWord: 'Has the word',
  doesNotHaveTheWord: 'Doesn\'t have',
  hasAttachment: 'Has attachment',
};
