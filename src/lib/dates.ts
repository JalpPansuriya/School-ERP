import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isSameDay,
  isWeekend as dfIsWeekend,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

export function isoToDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function isWeekend(date: Date): boolean {
  return dfIsWeekend(date);
}

/** Latest weekday on or before the given date (Sat/Sun roll back to Friday). */
export function latestSchoolDay(from: Date = new Date()): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (isWeekend(d)) d.setDate(d.getDate() - 1);
  return d;
}

/** Monday of the week containing the given date. */
export function startOfWeekMonday(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

/** The five school days (Mon-Fri) of the week containing the date. */
export function schoolWeek(date: Date): Date[] {
  const monday = startOfWeekMonday(date);
  return [0, 1, 2, 3, 4].map((i) => addDays(monday, i));
}

function asDate(value: string | Date): Date {
  if (value instanceof Date) return value;
  return value.includes('T') ? new Date(value) : isoToDate(value);
}

export function formatDate(value: string | Date): string {
  return format(asDate(value), 'MMM d, yyyy');
}

export function formatDateShort(value: string | Date): string {
  return format(asDate(value), 'MMM d');
}

export function formatDayShort(value: string | Date): string {
  return format(asDate(value), 'EEE');
}

export function formatTime(value: string | Date): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return format(d, 'hh:mm a');
}

export function formatDateTime(value: string | Date): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return `${format(d, 'MMM d, yyyy')} \u00b7 ${format(d, 'hh:mm a')}`;
}

export function formatReportRange(from: string, to: string): string {
  const a = isoToDate(from);
  const b = isoToDate(to);
  const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (sameMonth) {
    return `${format(a, 'MMM d')} \u2013 ${format(b, 'd, yyyy')}`;
  }
  return `${format(a, 'MMM d')} \u2013 ${format(b, 'MMM d, yyyy')}`;
}

/** Today / Yesterday / date label for message feeds. */
export function relativeDayLabel(value: string | Date, now: Date = new Date()): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  if (isSameDay(d, now)) return 'Today';
  if (isSameDay(d, addDays(now, -1))) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
}

export function isToday(value: string | Date): boolean {
  const d = typeof value === 'string' ? isoToDate(value) : value;
  return isSameDay(d, new Date());
}

export function daysBetween(aISO: string, bISO: string): number {
  return differenceInCalendarDays(isoToDate(bISO), isoToDate(aISO));
}

export function withinRange(dateISO: string, fromISO: string, toISO: string): boolean {
  return dateISO >= fromISO && dateISO <= toISO;
}

export interface DateRange {
  from: string;
  to: string;
  label: string;
}

export function weekRange(anchor: Date): DateRange {
  const monday = startOfWeekMonday(anchor);
  const sunday = addDays(monday, 6);
  return {
    from: toISODate(monday),
    to: toISODate(sunday),
    label: formatReportRange(toISODate(monday), toISODate(sunday)),
  };
}

export function monthRange(anchor: Date): DateRange {
  const first = startOfMonth(anchor);
  const last = endOfMonth(anchor);
  return {
    from: toISODate(first),
    to: toISODate(last),
    label: format(first, 'MMMM yyyy'),
  };
}

export function shiftWeek(anchor: Date, delta: number): Date {
  return addDays(anchor, delta * 7);
}

export function shiftMonth(anchor: Date, delta: number): Date {
  const d = new Date(anchor.getFullYear(), anchor.getMonth() + delta, 1);
  return d;
}

/** Clamp an ISO datetime so it is never in the future. */
export function clampToNow(value: Date, now: Date = new Date()): Date {
  return value.getTime() > now.getTime() ? new Date(now.getTime() - 60_000) : value;
}
