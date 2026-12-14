import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Send, Users, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { DateField } from '@/components/ui/DateField';
import { StatCard } from '@/components/ui/StatCard';
import { useErpStore } from '@/store/useErpStore';
import { demoClassLabel, selectClassStudents } from '@/store/selectors';
import { formatDate, formatTime, latestSchoolDay, toISODate, todayISO } from '@/lib/dates';
import type { AttendanceStatus } from '@/types';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/cn';

const PAGE_SIZE = 10;

function ToggleGroup({
  value,
  onChange,
  name,
}: {
  value: AttendanceStatus;
  onChange: (status: AttendanceStatus) => void;
  name: string;
}) {
  return (
    <div className="inline-flex rounded-xl border border-ink-200 bg-white p-0.5" role="group" aria-label={`Attendance for ${name}`}>
      <button
        type="button"
        aria-pressed={value === 'present'}
        onClick={() => onChange('present')}
        className={cn(
          'inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3 sm:text-xs',
          value === 'present'
            ? 'bg-success-50 text-success-600 ring-1 ring-success-500/20'
            : 'text-ink-400 hover:bg-ink-50 hover:text-ink-600',
        )}
      >
        <CheckCircle2 className="hidden h-3.5 w-3.5 sm:block" />
        Present
      </button>
      <button
        type="button"
        aria-pressed={value === 'absent'}
        onClick={() => onChange('absent')}
        className={cn(
          'inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3 sm:text-xs',
          value === 'absent'
            ? 'bg-danger-50 text-danger-600 ring-1 ring-danger-500/20'
            : 'text-ink-400 hover:bg-ink-50 hover:text-ink-600',
        )}
      >
        <XCircle className="hidden h-3.5 w-3.5 sm:block" />
        Absent
      </button>
    </div>
  );
}

export default function Attendance() {
  const students = useErpStore((state) => state.students);
  const attendance = useErpStore((state) => state.attendance);
  const submitAttendance = useErpStore((state) => state.submitAttendance);
  const classStudents = selectClassStudents({ students });

  const [date, setDate] = useState(toISODate(latestSchoolDay()));
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [page, setPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach((student) => {
      const record = attendance.find(
        (item) => item.studentId === student.id && item.date === date,
      );
      next[student.id] = record?.status ?? 'present';
    });
    setStatuses(next);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, attendance, students]);

  const presentCount = useMemo(
    () => classStudents.filter((student) => (statuses[student.id] ?? 'present') === 'present').length,
    [classStudents, statuses],
  );
  const absentCount = classStudents.length - presentCount;

  const existing = attendance.filter((record) => record.date === date);
  const lastSubmitted = existing
    .slice()
    .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))[0];
  const alreadyAlerted = useErpStore((state) =>
    state.messages.some(
      (message) =>
        message.type === 'Absent Alert' &&
        message.createdAt.slice(0, 10) === date &&
        state.students.filter((entry) => entry.id === message.studentId).length > 0,
    ),
  );

  const totalPages = Math.max(1, Math.ceil(classStudents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = classStudents.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setStatuses((current) => ({ ...current, [studentId]: status }));
  };

  const resetLocal = () => {
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach((student) => {
      const record = attendance.find(
        (item) => item.studentId === student.id && item.date === date,
      );
      next[student.id] = record?.status ?? 'present';
    });
    setStatuses(next);
    toast('Changes discarded', 'info');
  };

  const commit = (notify: boolean) => {
    const result = submitAttendance({ date, statuses, notify });
    if (!result.ok) {
      toast('Could not submit attendance', 'error');
      return;
    }
    setConfirmOpen(false);
    if (notify) {
      toast(
        'Attendance submitted',
        'success',
        result.alerted > 0
          ? `${result.alerted} parent${result.alerted === 1 ? '' : 's'} notified via WhatsApp.`
          : 'Alerts were already sent for these students today.',
      );
    } else {
      toast('Attendance submitted', 'success', 'No absentees, so no alerts were sent.');
    }
  };

  const handleSubmit = () => {
    if (absentCount === 0) {
      commit(false);
      return;
    }
    setConfirmOpen(true);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Attendance"
        subtitle="Mark and submit student attendance"
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-500">
            <CalendarDays className="h-4 w-4 text-primary-500" />
            {demoClassLabel()}
          </div>
        }
      />

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1.2fr]">
          <div>
            <label className="field-label" htmlFor="att-class">
              Class
            </label>
            <select id="att-class" className="field-control" value="grade-7" disabled>
              <option value="grade-7">Grade 7</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="att-section">
              Section
            </label>
            <select id="att-section" className="field-control" value="A" disabled>
              <option value="A">A</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="att-date">
              Date
            </label>
            <DateField
              id="att-date"
              value={date}
              max={todayISO()}
              onChange={(value) => {
                if (!value) return;
                if (value > todayISO()) {
                  toast('Future dates are not allowed', 'warning');
                  return;
                }
                setDate(value);
              }}
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Present"
          value={presentCount}
          tone="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
        <StatCard
          label="Absent"
          value={absentCount}
          tone="danger"
          icon={<XCircle className="h-5 w-5" />}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
        <StatCard
          label="Total Students"
          value={classStudents.length}
          tone="primary"
          icon={<Users className="h-5 w-5" />}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Users className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-ink-900">Student List ({demoClassLabel()})</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lastSubmitted ? (
              <Badge tone="success">
                Saved {formatTime(lastSubmitted.submittedAt)} · {lastSubmitted.markedBy}
              </Badge>
            ) : (
              <Badge tone="warning">Not submitted</Badge>
            )}
            <button
              type="button"
              onClick={() => {
                const next: Record<string, AttendanceStatus> = {};
                classStudents.forEach((student) => {
                  next[student.id] = 'present';
                });
                setStatuses(next);
              }}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-primary-700 transition hover:bg-primary-50"
            >
              Mark all present
            </button>
          </div>
        </div>

        <div className="hidden md:block">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="table-head">
                <th className="w-12 px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 text-right font-semibold">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {rows.map((student, index) => (
                <tr key={student.id} className="transition hover:bg-ink-50/60">
                  <td className="px-4 py-3 text-ink-500">
                    {(safePage - 1) * PAGE_SIZE + index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={student.name} size="sm" />
                      <div>
                        <p className="font-semibold text-ink-900">{student.name}</p>
                        <p className="text-xs text-ink-400">{student.studentId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ToggleGroup
                      name={student.name}
                      value={statuses[student.id] ?? 'present'}
                      onChange={(status) => setStatus(student.id, status)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-ink-100 md:hidden">
          {rows.map((student) => (
            <div key={student.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={student.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{student.name}</p>
                  <p className="text-xs text-ink-400">{student.studentId}</p>
                </div>
              </div>
              <ToggleGroup
                name={student.name}
                value={statuses[student.id] ?? 'present'}
                onChange={(status) => setStatus(student.id, status)}
              />
            </div>
          ))}
        </div>

        <Pagination
          page={safePage}
          pageSize={PAGE_SIZE}
          total={classStudents.length}
          onPageChange={setPage}
        />

        <div className="flex flex-col-reverse gap-2 border-t border-ink-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-ink-400">
            {absentCount > 0
              ? `${absentCount} parent${absentCount === 1 ? '' : 's'} will be notified after confirmation.`
              : 'All students are present for this date.'}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={resetLocal} className="flex-none sm:flex-none">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1 whitespace-nowrap sm:flex-none"
              leftIcon={<CheckCircle2 className="hidden h-4 w-4 sm:block" />}
            >
              Submit Attendance
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Notify Parents?"
        description={`Attendance has been marked for ${demoClassLabel()} on ${formatDate(date)}.`}
        icon={<Send className="h-5 w-5" />}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => commit(true)}>
              Send Notification
            </Button>
          </>
        }
      >
        <div className="rounded-xl bg-primary-50 px-4 py-3.5">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary-800">
            <Users className="h-4 w-4" />
            {absentCount} parent{absentCount === 1 ? '' : 's'} will be notified about their
            child&apos;s absence.
          </p>
          <p className="mt-1 text-xs text-primary-700/80">
            Sending the notification also saves this attendance.
            {alreadyAlerted ? ' Some alerts may already have been sent today.' : ''}
          </p>
        </div>
        <p className="mt-3 px-1 text-xs text-ink-400">
          Alerts appear in Message History and the WhatsApp preview.
        </p>
      </Modal>
    </div>
  );
}
