import { ACTION_BADGE_COLORS, ACTION_LABELS } from '@/lib/constants';

interface BadgeProps {
  actionKey: string;
  value: string;
}

export function Badge({ actionKey, value }: BadgeProps) {
  const colors = ACTION_BADGE_COLORS[actionKey] ?? ACTION_BADGE_COLORS.label!;

  const label = actionKey === 'label'
    ? value
    : actionKey === 'forwardTo'
      ? `Fwd: ${value}`
      : actionKey === 'smartLabelToApply'
        ? `Smart: ${value.replace('^smartlabel_', '')}`
        : ACTION_LABELS[actionKey] ?? actionKey;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${colors.bg} ${colors.text} ${colors.darkBg} ${colors.darkText}`}>
      {label}
    </span>
  );
}
