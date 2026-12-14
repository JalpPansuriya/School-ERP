import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'success' | 'danger' | 'warning' | 'primary' | 'neutral' | 'info';

const tones: Record<Tone, string> = {
  success: 'bg-success-50 text-success-600',
  danger: 'bg-danger-50 text-danger-600',
  warning: 'bg-warning-50 text-warning-600',
  primary: 'bg-primary-50 text-primary-700',
  neutral: 'bg-ink-100 text-ink-600',
  info: 'bg-sky-50 text-sky-700',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  dot?: boolean;
}

export function Badge({ tone = 'neutral', dot, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cn('chip', tones[tone], className)} {...rest}>
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
