import { LogoMark } from '@/components/ui/Logo';
import { SCHOOL } from '@/data/constants';
import { GlobalSearch } from './GlobalSearch';
import { NotificationBell } from './NotificationBell';

export interface TopbarProps {
  onOpenMenu: () => void;
}

export function Topbar({ onOpenMenu }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-200/60 bg-canvas/85 backdrop-blur-md lg:rounded-t-2xl">
      <div className="flex items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="icon-btn border border-ink-200 bg-white lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        </button>

        <div className="flex min-w-0 items-center gap-2 lg:hidden">
          <LogoMark className="h-8 w-8" />
          <span className="truncate text-sm font-extrabold text-ink-900">{SCHOOL.name}</span>
        </div>

        <div className="ml-auto hidden flex-1 justify-end md:flex">
          <GlobalSearch className="max-w-md" />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-3">
          <NotificationBell />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <GlobalSearch />
      </div>
    </header>
  );
}
