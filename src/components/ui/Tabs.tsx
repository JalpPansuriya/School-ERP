import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: number;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  fullWidth?: boolean;
}

export function Tabs({ items, value, onChange, className, fullWidth }: TabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        'no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-2xl border border-ink-200 bg-white p-1.5 shadow-card sm:w-auto',
        fullWidth && 'sm:w-full',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2.5 text-[13px] font-semibold transition focus-ring sm:gap-2 sm:px-4 sm:text-sm',
              active
                ? 'bg-primary-50 text-primary-700 shadow-[inset_0_0_0_1px_rgba(124,58,237,0.18)]'
                : 'text-ink-500 hover:bg-ink-50 hover:text-ink-800',
            )}
          >
            {item.icon ? <span className="hidden sm:inline-flex">{item.icon}</span> : null}
            {item.label}
            {typeof item.badge === 'number' ? (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                  active ? 'bg-primary-100 text-primary-700' : 'bg-ink-100 text-ink-600',
                )}
              >
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
