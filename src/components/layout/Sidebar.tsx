import { Brand } from '@/components/ui/Logo';
import { cn } from '@/lib/cn';
import { NavList } from './NavList';
import { UserMenu } from './UserMenu';
import type { Role } from '@/types';
import { useCurrentUser } from '@/store/useErpStore';

export function Sidebar({ className }: { className?: string }) {
  const user = useCurrentUser();
  const role: Role = user?.role ?? 'admin';

  return (
    <aside
      className={cn(
        'flex w-[264px] shrink-0 flex-col border border-ink-200/70 bg-white px-4 py-6 shadow-card',
        className,
      )}
    >
      <div className="px-2">
        <Brand align="left" />
      </div>
      <div className="mt-8 flex-1 overflow-y-auto pr-1">
        <NavList role={role} />
      </div>
      <div className="mt-4 border-t border-ink-100 pt-4">
        <UserMenu />
        <p className="mt-3 px-2 text-[10px] font-medium uppercase tracking-wider text-ink-300">
          Demo workspace · Data saved locally
        </p>
      </div>
    </aside>
  );
}
