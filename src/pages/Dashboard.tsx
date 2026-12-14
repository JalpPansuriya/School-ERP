import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
  Send,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { subDays } from 'date-fns';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { AttendanceBar } from '@/components/charts/AttendanceBar';
import { useCurrentUser, useErpStore } from '@/store/useErpStore';
import {
  absentStudentsForDate,
  attendanceSummaryForDate,
  demoClassLabel,
  groupMessages,
  latestAttendanceDate,
  messageStats,
  selectClassStudents,
  weeklyAttendanceSeries,
} from '@/store/selectors';
import { relativeDayLabel, formatTime } from '@/lib/dates';
import type { MessageType } from '@/types';
import { cn } from '@/lib/cn';

const typeIcon: Record<MessageType, typeof Send> = {
  Homework: CalendarDays,
  Announcement: MessageSquare,
  Reminder: AlertCircle,
  'Absent Alert': XCircle,
  'Test Marks': BarChart3,
  Report: BarChart3,
};

export default function Dashboard() {
  const user = useCurrentUser();
  const students = useErpStore((state) => state.students);
  const attendance = useErpStore((state) => state.attendance);
  const messages = useErpStore((state) => state.messages);
  const [weekOffset, setWeekOffset] = useState(0);
  const navigate = useNavigate();

  const classStudents = selectClassStudents({ students });
  const latestDate = latestAttendanceDate({ attendance });
  const summary = latestDate
    ? attendanceSummaryForDate({ attendance, students }, latestDate)
    : { total: classStudents.length, present: 0, absent: 0, percent: 0 };
  const stats = messageStats({ messages });
  const absentees = latestDate ? absentStudentsForDate({ attendance, students }, latestDate) : [];
  const recent = groupMessages({ messages, students }, 4);
  const series = weeklyAttendanceSeries(
    { attendance, students },
    weekOffset === 0 ? new Date() : subDays(new Date(), 7),
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${user?.name ?? 'Meera Patel'}. Here is today's snapshot.`}
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-500">
            <CalendarDays className="h-4 w-4 text-primary-500" />
            {demoClassLabel()}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        <StatCard label="Total Students" value={classStudents.length} icon={<Users className="h-5 w-5" />} />
        <StatCard
          label="Present"
          value={summary.present}
          tone="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Absent"
          value={summary.absent}
          tone="danger"
          icon={<XCircle className="h-5 w-5" />}
        />
        <StatCard
          label="Messages Sent"
          value={stats.total}
          tone="info"
          icon={<Send className="h-5 w-5" />}
        />
        <StatCard
          label="Failed"
          value={stats.failed}
          tone="warning"
          icon={<AlertCircle className="h-5 w-5" />}
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="items-center">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <BarChart3 className="h-4 w-4" />
              </span>
              <CardTitle>Weekly Attendance</CardTitle>
            </div>
            <div className="relative">
              <select
                value={weekOffset}
                onChange={(event) => setWeekOffset(Number(event.target.value))}
                aria-label="Attendance week"
                className="h-9 cursor-pointer appearance-none rounded-xl border border-ink-200 bg-white pl-3 pr-8 text-xs font-semibold text-ink-600 outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
              >
                <option value={0}>This Week</option>
                <option value={1}>Last Week</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
            </div>
          </CardHeader>
          <CardBody className="pt-2">
            <AttendanceBar data={series} />
            <p className="mt-1 text-xs text-ink-400">
              Daily attendance for {demoClassLabel()}. Days without marking stay blank.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="items-center">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Users className="h-4 w-4" />
              </span>
              <CardTitle>Absent Students ({absentees.length})</CardTitle>
            </div>
            <Link
              to="/attendance"
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-primary-700 transition hover:bg-primary-50"
            >
              View All
            </Link>
          </CardHeader>
          <CardBody className="space-y-1 pt-2">
            {absentees.length === 0 ? (
              <p className="rounded-xl bg-success-50 px-3 py-6 text-center text-sm font-medium text-success-600">
                Everyone is present today.
              </p>
            ) : (
              absentees.slice(0, 5).map((student) => (
                <div
                  key={student.id}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-ink-50"
                >
                  <Avatar name={student.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{student.name}</p>
                    <p className="truncate text-xs text-ink-500">{demoClassLabel()}</p>
                  </div>
                  <Badge tone="danger">Absent</Badge>
                </div>
              ))
            )}
            <button
              type="button"
              onClick={() => navigate('/attendance')}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink-200 py-2 text-xs font-semibold text-ink-500 transition hover:border-primary-300 hover:text-primary-700"
            >
              Open attendance
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card className="min-w-0">
          <CardHeader className="items-center">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <MessageSquare className="h-4 w-4" />
              </span>
              <CardTitle>Recent Messages</CardTitle>
            </div>
            <Link
              to="/messages"
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-primary-700 transition hover:bg-primary-50"
            >
              View All
            </Link>
          </CardHeader>
          <CardBody className="space-y-1 pt-2">
            {recent.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">No messages yet.</p>
            ) : (
              recent.map((group) => {
                const Icon = typeIcon[group.type];
                return (
                  <button
                    key={group.key}
                    type="button"
                    onClick={() =>
                      group.count === 1
                        ? navigate(`/messages/preview/${group.studentIds[0]}`)
                        : navigate(`/messages?type=${encodeURIComponent(group.type)}`)
                    }
                    className="flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-ink-50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-ink-900">
                          {group.title}
                        </span>
                        {group.count > 1 ? (
                          <span className="shrink-0 rounded-full bg-ink-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-500">
                            {group.count}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-ink-500">
                        {group.preview}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[11px] font-medium text-ink-400">
                      {relativeDayLabel(group.createdAt)}
                      <span className="mt-0.5 block">{formatTime(group.createdAt)}</span>
                    </span>
                  </button>
                );
              })
            )}
          </CardBody>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="items-center">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Zap className="h-4 w-4" />
              </span>
              <CardTitle>Quick Actions</CardTitle>
            </div>
          </CardHeader>
          <CardBody className="space-y-3 pt-2">
            <Link
              to="/attendance"
              className="group flex items-center justify-between rounded-2xl bg-primary-600 px-4 py-4 text-white shadow-lift transition hover:bg-primary-700"
            >
              <span className="flex items-center gap-3">
                <CalendarDays className="h-5 w-5" />
                <span className="text-sm font-bold">Mark Attendance</span>
              </span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/messages/send"
              className="group flex items-center justify-between rounded-2xl bg-primary-50 px-4 py-4 text-primary-700 transition hover:bg-primary-100"
            >
              <span className="flex items-center gap-3">
                <Send className="h-5 w-5" />
                <span className="text-sm font-bold">Send Message</span>
              </span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <div
              className={cn(
                'flex items-center justify-between rounded-2xl border border-ink-100 px-4 py-3 text-xs',
                stats.failed > 0 ? 'bg-danger-50/60' : 'bg-ink-50/60',
              )}
            >
              <span className="font-semibold text-ink-600">Failed messages</span>
              <Link
                to="/messages?status=failed"
                className={cn(
                  'font-bold',
                  stats.failed > 0 ? 'text-danger-600 hover:underline' : 'text-ink-500',
                )}
              >
                {stats.failed} to retry
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
