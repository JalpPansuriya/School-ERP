import { cn } from '@/lib/cn';
import { SCHOOL } from '@/data/constants';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label="Bright Future School logo" className={className}>
      <g stroke="#C4B5FD" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M15 22c-4 6-5 14-3 21" />
        <path d="M18 25c-3 5-3.6 11-2 16" />
        <path d="M49 22c4 6 5 14 3 21" />
        <path d="M46 25c3 5 3.6 11 2 16" />
      </g>
      <g fill="#FBBF24">
        <circle cx="32" cy="15.5" r="5" />
        <g stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round">
          <path d="M32 3.5v3.2" />
          <path d="M24.5 6.5l1.6 2.8" />
          <path d="M39.5 6.5l-1.6 2.8" />
          <path d="M20 13l2.8 1.4" />
          <path d="M44 13l-2.8 1.4" />
        </g>
      </g>
      <path
        d="M9 30.5c7.4-4.6 15.1-4.9 23-1.1v22.3c-7.9-3.7-15.6-3.4-23 1.2V30.5Z"
        fill="#A78BFA"
      />
      <path
        d="M55 30.5c-7.4-4.6-15.1-4.9-23-1.1v22.3c7.9-3.7 15.6-3.4 23 1.2V30.5Z"
        fill="#8B5CF6"
      />
      <path d="M32 29.6v21.9" stroke="#6D28D9" strokeWidth="1.4" opacity="0.45" />
    </svg>
  );
}

export function Brand({
  className,
  compact = false,
  align = 'center',
}: {
  className?: string;
  compact?: boolean;
  align?: 'left' | 'center';
}) {
  return (
    <div
      className={cn(
        'flex flex-col',
        align === 'center' ? 'items-center text-center' : 'items-start text-left',
        className,
      )}
    >
      <LogoMark className={compact ? 'h-9 w-9' : 'h-14 w-14'} />
      <p className={cn('mt-2 font-extrabold leading-tight text-ink-900', compact ? 'text-sm' : 'text-lg')}>
        {SCHOOL.name}
      </p>
      <p className={cn('text-ink-500', compact ? 'text-[10px]' : 'text-xs')}>{SCHOOL.tagline}</p>
    </div>
  );
}
