import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useErpStore } from '@/store/useErpStore';
import { demoClassLabel, selectClassStudents } from '@/store/selectors';
import { Avatar } from '@/components/ui/Avatar';
import { NAV_ITEMS } from './navItems';
import { cn } from '@/lib/cn';

export function GlobalSearch({ className }: { className?: string }) {
  const students = useErpStore((state) => state.students);
  const messages = useErpStore((state) => state.messages);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false));

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return null;
    const studentMatches = selectClassStudents({ students })
      .filter(
        (student) =>
          student.name.toLowerCase().includes(term) ||
          student.studentId.toLowerCase().includes(term) ||
          student.parentName.toLowerCase().includes(term),
      )
      .slice(0, 4);
    const pageMatches = NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(term)).slice(
      0,
      3,
    );
    const messageMatches = messages
      .filter(
        (message) =>
          message.content.toLowerCase().includes(term) ||
          message.type.toLowerCase().includes(term) ||
          message.senderName.toLowerCase().includes(term),
      )
      .slice(0, 3);
    return { studentMatches, pageMatches, messageMatches };
  }, [query, students, messages]);

  const go = (path: string) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div className={cn('relative w-full', className)} ref={ref}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search students, messages or pages…"
          aria-label="Global search"
          className="h-11 w-full rounded-xl border border-ink-200 bg-white pl-10 pr-3 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
        />
      </div>

      {open && results ? (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-ink-100 bg-white p-2 shadow-pop animate-pop">
          {results.studentMatches.length > 0 ? (
            <div className="mb-1">
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-400">
                Students
              </p>
              {results.studentMatches.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => go(`/students?student=${student.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-ink-50"
                >
                  <Avatar name={student.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-800">
                      {student.name}
                    </span>
                    <span className="block text-xs text-ink-400">
                      {student.studentId} · {demoClassLabel()}
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-300" />
                </button>
              ))}
            </div>
          ) : null}
          {results.pageMatches.length > 0 ? (
            <div className="mb-1">
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-400">
                Pages
              </p>
              {results.pageMatches.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.to)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-ink-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 text-sm font-semibold text-ink-800">{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-300" />
                  </button>
                );
              })}
            </div>
          ) : null}
          {results.messageMatches.length > 0 ? (
            <div>
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-400">
                Message history
              </p>
              {results.messageMatches.map((message) => (
                <button
                  key={message.id}
                  type="button"
                  onClick={() => go('/messages')}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-ink-50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-100 text-xs font-bold text-ink-500">
                    {message.type.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-800">
                      {message.type}
                    </span>
                    <span className="block truncate text-xs text-ink-400">
                      {message.content.replace(/\s+/g, ' ').slice(0, 60)}…
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}
          {results.studentMatches.length + results.pageMatches.length + results.messageMatches.length ===
          0 ? (
            <p className="px-3 py-6 text-center text-sm text-ink-500">
              No matches for “{query.trim()}”.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
