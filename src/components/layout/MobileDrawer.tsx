import { useEffect } from 'react';
import { X } from 'lucide-react';
import { Brand } from '@/components/ui/Logo';
import { NavList } from './NavList';
import { UserMenu } from './UserMenu';
import { cn } from '@/lib/cn';
import type { Role } from '@/types';
import { useCurrentUser } from '@/store/useErpStore';

export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const user = useCurrentUser();
  const role: Role = user?.role ?? 'admin';

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 lg:hidden',
        open ? 'visible' : 'pointer-events-none invisible',
      )}
      aria-hidden={!open}
    >
      <div
        className={cn(
          'absolute inset-0 bg-ink-900/40 backdrop-blur-[2px] transition-opacity duration-200',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'absolute inset-y-0 left-0 flex w-[84%] max-w-[320px] flex-col bg-white shadow-pop transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
      >
        <div className="flex items-start justify-between px-5 pt-5">
          <Brand align="left" />
          <button
            type="button"
            onClick={onClose}
            className="icon-btn -mr-1 border border-ink-200"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-6 flex-1 overflow-y-auto px-4">
          <NavList role={role} onNavigate={onClose} />
        </div>
        <div className="safe-bottom border-t border-ink-100 px-4 pb-4 pt-3">
          <UserMenu onNavigate={onClose} />
        </div>
      </aside>
    </div>
  );
}
