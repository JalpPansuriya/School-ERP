import { useState } from 'react';
import { Bell, CheckCheck, CircleAlert, Info, UserRoundX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useErpStore } from '@/store/useErpStore';
import { useClickOutside } from '@/hooks/useClickOutside';
import { relativeDayLabel, formatTime } from '@/lib/dates';
import { cn } from '@/lib/cn';

export function NotificationBell() {
  const notifications = useErpStore((state) => state.notifications);
  const markAllRead = useErpStore((state) => state.markNotificationsRead);
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false));
  const navigate = useNavigate();

  const unread = notifications.filter((item) => !item.read).length;

  const targetFor = (kind: string) => {
    if (kind === 'failed') return '/messages?status=failed';
    if (kind === 'absent') return '/attendance';
    return '/dashboard';
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        className="icon-btn relative border border-ink-200 bg-white hover:border-primary-200"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 ? (
          <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-primary-600" />
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-pop animate-pop">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-ink-900">Notifications</p>
              <p className="text-xs text-ink-500">
                {unread > 0 ? `${unread} unread` : 'You are all caught up'}
              </p>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary-700 transition hover:bg-primary-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink-500">No notifications yet.</p>
            ) : (
              notifications.map((item) => {
                const Icon =
                  item.kind === 'failed' ? CircleAlert : item.kind === 'absent' ? UserRoundX : Info;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      markAllRead();
                      setOpen(false);
                      navigate(targetFor(item.kind));
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-ink-50 px-4 py-3 text-left transition last:border-0 hover:bg-ink-50/70',
                      !item.read && 'bg-primary-50/40',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                        item.kind === 'failed'
                          ? 'bg-danger-50 text-danger-600'
                          : item.kind === 'absent'
                            ? 'bg-warning-50 text-warning-600'
                            : 'bg-primary-50 text-primary-600',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-ink-800">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">
                        {item.detail}
                      </span>
                      <span className="mt-1 block text-[11px] font-medium text-ink-400">
                        {relativeDayLabel(item.createdAt)} · {formatTime(item.createdAt)}
                      </span>
                    </span>
                    {!item.read ? (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-500" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
