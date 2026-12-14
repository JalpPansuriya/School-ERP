import { cn } from '@/lib/cn';

const sizes = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-xl',
};

export interface AvatarProps {
  name: string;
  color?: string;
  size?: keyof typeof sizes;
  className?: string;
  ring?: boolean;
}

export function initialsOf(name: string): string {
  const parts = name
    .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ name, color = '#7C3AED', size = 'md', className, ring }: AvatarProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold',
        sizes[size],
        ring && 'ring-2 ring-white',
        className,
      )}
      style={{ backgroundColor: `${color}1a`, color }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}
