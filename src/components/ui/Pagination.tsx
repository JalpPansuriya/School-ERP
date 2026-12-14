import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function pageList(current: number, totalPages: number): Array<number | 'dots'> {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'dots'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);
  if (start > 2) pages.push('dots');
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < totalPages - 1) pages.push('dots');
  pages.push(totalPages);
  return pages;
}

export function Pagination({ page, pageSize, total, onPageChange, className }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(total, safePage * pageSize);

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-ink-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5',
        className,
      )}
    >
      <p className="text-xs text-ink-500 sm:text-sm">
        Showing <span className="font-semibold text-ink-700">{from}</span> –{' '}
        <span className="font-semibold text-ink-700">{to}</span> of{' '}
        <span className="font-semibold text-ink-700">{total}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className="icon-btn h-9 w-9 border border-ink-200 disabled:opacity-40"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="hidden items-center gap-1 xs:flex">
          {pageList(safePage, totalPages).map((item, index) =>
            item === 'dots' ? (
              <span key={`dots-${index}`} className="px-1 text-sm text-ink-400">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === safePage ? 'page' : undefined}
                className={cn(
                  'h-9 min-w-[36px] rounded-lg px-2 text-sm font-semibold transition focus-ring',
                  item === safePage
                    ? 'bg-primary-600 text-white shadow-lift'
                    : 'text-ink-600 hover:bg-ink-100',
                )}
              >
                {item}
              </button>
            ),
          )}
        </div>
        <span className="px-1 text-sm font-semibold text-ink-600 xs:hidden">
          {safePage} / {totalPages}
        </span>
        <button
          type="button"
          className="icon-btn h-9 w-9 border border-ink-200 disabled:opacity-40"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
