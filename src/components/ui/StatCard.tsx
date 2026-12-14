import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'primary' | 'success' | 'danger' | 'warning' | 'info';

const tones: Record<Tone, { icon: string; value?: string }> = {
  primary: { icon: 'bg-primary-50 text-primary-600' },
  success: { icon: 'bg-success-50 text-success-600' },
  danger: { icon: 'bg-danger-50 text-danger-600' },
  warning: { icon: 'bg-warning-50 text-warning-600' },
  info: { icon: 'bg-sky-50 text-sky-600' },
};

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone?: Tone;
  hint?: ReactNode;
  className?: string;
}

export function StatCard({ label, value, icon, tone = 'primary', hint, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'card flex items-center gap-3 p-4',
        className,
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 sm:rounded-2xl',
          tones[tone].icon,
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[12px] font-medium leading-tight text-ink-500 sm:text-[13px]">{label}</p>
        <p className="text-xl font-extrabold leading-tight text-ink-900 sm:text-2xl">{value}</p>
        {hint ? <p className="mt-0.5 text-xs text-ink-400">{hint}</p> : null}
      </div>
    </div>
  );
}
