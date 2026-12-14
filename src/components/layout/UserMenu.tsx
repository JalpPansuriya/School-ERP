import { useState } from 'react';
import {
  ChevronDown,
  LogOut,
  RotateCcw,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useCurrentUser, useErpStore } from '@/store/useErpStore';
import { useClickOutside } from '@/hooks/useClickOutside';
import { cn } from '@/lib/cn';
import { toast } from '@/lib/toast';

export function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const user = useCurrentUser();
  const resetDemo = useErpStore((state) => state.resetDemo);
  const logout = useErpStore((state) => state.logout);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false));

  if (!user) return null;

  const go = (path: string) => {
    setOpen(false);
    onNavigate?.();
    navigate(path);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-2xl border border-ink-100 bg-white px-2.5 py-2 text-left transition hover:border-primary-200 hover:bg-primary-50/40 focus-ring"
      >
        <span className="relative">
          <Avatar name={user.name} color={user.avatarColor} size="md" />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-success-500" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink-900">{user.name}</span>
          <span className="block text-xs font-medium capitalize text-ink-500">
            {user.role === 'admin' ? 'Admin' : 'Staff'}
          </span>
        </span>
        <ChevronDown
          className={cn('h-4 w-4 shrink-0 text-ink-400 transition', open && 'rotate-180')}
        />
      </button>

      {open ? (
        <div className="absolute bottom-full left-0 z-40 mb-2 w-full overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-pop animate-pop">
          <div className="flex items-center gap-2 px-3 py-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success-600" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink-700">Signed in as {user.name}</p>
              <p className="truncate text-[11px] text-ink-400">{user.email}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-ink-100" />
          {user.role === 'admin' ? (
            <button
              type="button"
              onClick={() => go('/settings')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-700 transition hover:bg-ink-50"
            >
              <Settings className="h-4 w-4 text-ink-400" />
              Settings
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => go('/students')}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-700 transition hover:bg-ink-50"
          >
            <UserRound className="h-4 w-4 text-ink-400" />
            My class
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirmReset(true);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-700 transition hover:bg-ink-50"
          >
            <RotateCcw className="h-4 w-4 text-ink-400" />
            Reset demo data
          </button>
          <div className="my-1 h-px bg-ink-100" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
              logout();
              toast('Signed out', 'info');
              navigate('/login');
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-danger-600 transition hover:bg-danger-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      ) : null}

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo data?"
        description="All changes you made will be cleared and the original class data will be restored."
        icon={<RotateCcw className="h-5 w-5" />}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
                toast('Demo data reset', 'success', 'Grade 7 – Section A has been restored.');
              }}
            >
              Reset data
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-600">
          Attendance, homework, marks, remarks and message history will all return to their seeded
          sample values. You will stay signed in.
        </p>
      </Modal>
    </div>
  );
}
