import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/dates';

export interface DateFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
}

export function DateField({
  id,
  value,
  onChange,
  min,
  max,
  disabled,
  className,
}: DateFieldProps) {
  return (
    <div className={cn('relative rounded-xl focus-within:ring-2 focus-within:ring-primary-100', className)}>
      <div
        className={cn(
          'field-control pointer-events-none flex items-center justify-between gap-2 pr-3',
          disabled && 'opacity-60',
        )}
      >
        <span className={cn('truncate', value ? 'text-ink-800' : 'text-ink-400')}>
          {value ? formatDate(value) : 'Select date'}
        </span>
        <CalendarDays className="h-4 w-4 shrink-0 text-ink-400" />
      </div>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer rounded-xl opacity-0 disabled:cursor-not-allowed"
      />
    </div>
  );
}
