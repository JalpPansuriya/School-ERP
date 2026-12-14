import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MessageSquare,
  Send,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { Field, Select } from '@/components/ui/Field';
import { DateField } from '@/components/ui/DateField';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SubjectBar } from '@/components/charts/SubjectBar';
import { WhatsAppPanel } from '@/components/domain/WhatsAppPreview';
import { useErpStore } from '@/store/useErpStore';
import {
  reportMetrics,
  selectClassStudents,
  verificationStatus,
} from '@/store/selectors';
import type { ReportMetrics } from '@/store/selectors';
import {
  formatDate,
  formatDateShort,
  formatDayShort,
  formatReportRange,
  latestSchoolDay,
  monthRange,
  shiftMonth,
  shiftWeek,
  toISODate,
  weekRange,
  withinRange,
} from '@/lib/dates';
import type { DateRange } from '@/lib/dates';
import { reportMessageContent } from '@/lib/templates';
import { cn } from '@/lib/cn';
import { comingSoon, toast } from '@/lib/toast';

type Mode = 'weekly' | 'monthly' | 'custom';

const MODE_TABS = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'custom', label: 'Custom' },
];

function pct(value: number): string {
  return `${value}%`;
}

function percentTone(value: number): 'success' | 'warning' | 'danger' {
  if (value >= 85) return 'success';
  if (value >= 70) return 'warning';
  return 'danger';
}

function MeterRow({
  label,
  value,
  detail,
  hasData,
}: {
  label: string;
  value: number;
  detail: string;
  hasData: boolean;
}) {
  const tone = percentTone(value);
  const bar = tone === 'success' ? 'bg-success-500' : tone === 'warning' ? 'bg-warning-500' : 'bg-danger-500';
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-ink-800">{label}</span>
        <span className="text-sm font-bold text-ink-900">{hasData ? pct(value) : 'No data'}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
        <div
          className={cn('h-full rounded-full transition-all', bar)}
          style={{ width: `${hasData ? Math.min(100, value) : 0}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-ink-500">{detail}</p>
    </div>
  );
}

export default function Reports() {
  const [searchParams] = useSearchParams();
  const students = useErpStore((state) => state.students);
  const attendance = useErpStore((state) => state.attendance);
  const homework = useErpStore((state) => state.homework);
  const marks = useErpStore((state) => state.marks);
  const remarks = useErpStore((state) => state.remarks);
  const sendMessages = useErpStore((state) => state.sendMessages);

  const classStudents = useMemo(
    () => [...selectClassStudents({ students })].sort((a, b) => a.name.localeCompare(b.name)),
    [students],
  );

  const latest = useMemo(() => latestSchoolDay(), []);
  const latestWeek = useMemo(() => weekRange(latest), [latest]);
  const latestMonth = useMemo(() => monthRange(latest), [latest]);

  const initialStudent = searchParams.get('student');
  const [studentId, setStudentId] = useState(
    classStudents.some((student) => student.id === initialStudent)
      ? (initialStudent as string)
      : (classStudents[0]?.id ?? ''),
  );
  const [mode, setMode] = useState<Mode>('weekly');
  const [anchor, setAnchor] = useState<Date>(latest);
  const [customFrom, setCustomFrom] = useState(latestWeek.from);
  const [customTo, setCustomTo] = useState(toISODate(latest));
  const [includeFeedback, setIncludeFeedback] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const customInvalid = mode === 'custom' && (!customFrom || !customTo || customFrom > customTo);

  const range: DateRange = useMemo(() => {
    if (mode === 'weekly') return weekRange(anchor);
    if (mode === 'monthly') return monthRange(anchor);
    return {
      from: customFrom,
      to: customTo,
      label: customInvalid ? 'Custom range' : formatReportRange(customFrom, customTo),
    };
  }, [mode, anchor, customFrom, customTo, customInvalid]);

  const canGoNext =
    mode === 'weekly' ? range.to < latestWeek.to : mode === 'monthly' ? range.to < latestMonth.to : false;

  const student = classStudents.find((item) => item.id === studentId);
  const data = useMemo(
    () => ({ students, attendance, homework, marks }),
    [students, attendance, homework, marks],
  );

  const metrics: ReportMetrics = useMemo(
    () =>
      customInvalid
        ? reportMetrics(data, studentId, '9999-01-01', '9999-01-01')
        : reportMetrics(data, studentId, range.from, range.to),
    [data, studentId, range.from, range.to, customInvalid],
  );

  const attendanceRecords = useMemo(
    () =>
      customInvalid
        ? []
        : attendance
            .filter((record) => record.studentId === studentId && withinRange(record.date, range.from, range.to))
            .sort((a, b) => a.date.localeCompare(b.date)),
    [attendance, studentId, range.from, range.to, customInvalid],
  );

  const rangeHomework = useMemo(
    () =>
      customInvalid
        ? []
        : homework
            .filter(
              (item) =>
                item.classId === student?.classId && withinRange(item.dueDate, range.from, range.to),
            )
            .sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    [homework, student?.classId, range.from, range.to, customInvalid],
  );

  const rangeMarks = useMemo(
    () =>
      customInvalid
        ? []
        : marks
            .filter((mark) => mark.studentId === studentId && withinRange(mark.date, range.from, range.to))
            .sort((a, b) => b.date.localeCompare(a.date)),
    [marks, studentId, range.from, range.to, customInvalid],
  );

  const studentRemarks = useMemo(
    () =>
      remarks
        .filter((remark) => remark.studentId === studentId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [remarks, studentId],
  );
  const latestRemark = studentRemarks[0];

  const classOverview = useMemo(
    () =>
      classStudents.map((item) => ({
        student: item,
        metrics: customInvalid
          ? reportMetrics(data, item.id, '9999-01-01', '9999-01-01')
          : reportMetrics(data, item.id, range.from, range.to),
      })),
    [classStudents, data, range.from, range.to, customInvalid],
  );

  const hasAnyData =
    metrics.attendance.total > 0 || metrics.homework.total > 0 || rangeMarks.length > 0;

  const messageContent = student
    ? reportMessageContent({
        student,
        rangeLabel: range.label,
        attendancePercent: metrics.attendance.percent,
        attendancePresent: metrics.attendance.present,
        attendanceTotal: metrics.attendance.total,
        homeworkPercent: metrics.homework.percent,
        homeworkCompleted: metrics.homework.completed,
        homeworkTotal: metrics.homework.total,
        averageMarks: metrics.marks.average,
        feedback: includeFeedback && latestRemark ? latestRemark.text : null,
      })
    : '';

  const shift = (delta: number) => {
    setAnchor((current) => (mode === 'weekly' ? shiftWeek(current, delta) : shiftMonth(current, delta)));
  };

  const changeMode = (next: string) => {
    setMode(next as Mode);
    setAnchor(latest);
  };

  const handleSend = () => {
    if (!student) return;
    const result = sendMessages({
      studentIds: [student.id],
      type: 'Report',
      content: messageContent,
    });
    setConfirmOpen(false);
    if (result.ok) {
      toast('Report sent', 'success', `${student.parentName} will receive it on WhatsApp.`);
    } else {
      toast(result.error ?? 'Could not send the report', 'error');
    }
  };

  if (classStudents.length === 0 || !student) {
    return (
      <div className="space-y-6">
        <PageHeader title="Reports" subtitle="View detailed academic and engagement reports" />
        <Card>
          <EmptyState
            icon={<BarChart3 className="h-6 w-6" />}
            title="No students yet"
            description="Add students to Grade 7 – Section A to generate reports."
          />
        </Card>
      </div>
    );
  }

  const verified = verificationStatus(student) === 'Verified';

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Reports"
        subtitle="View detailed academic and engagement reports"
        actions={
          <Button
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => comingSoon('Report export')}
          >
            Export
          </Button>
        }
      />

      {/* Controls */}
      <Card className="min-w-0 p-4 sm:p-5">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <Field label="Student" htmlFor="report-student">
            <Select
              id="report-student"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              options={classStudents.map((item) => ({
                value: item.id,
                label: `${item.name} (${item.studentId})`,
              }))}
            />
          </Field>
          <div>
            <span className="field-label">Period</span>
            <Tabs items={MODE_TABS} value={mode} onChange={changeMode} className="sm:max-w-md" />
          </div>
        </div>

        <div className="mt-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {mode === 'custom' ? (
            <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:max-w-xl sm:grid-cols-2">
              <Field label="From" htmlFor="report-from">
                <DateField id="report-from" value={customFrom} onChange={setCustomFrom} />
              </Field>
              <Field
                label="To"
                htmlFor="report-to"
                error={customInvalid ? 'Choose an end date on or after the start date.' : undefined}
              >
                <DateField id="report-to" value={customTo} onChange={setCustomTo} />
              </Field>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="icon-btn"
                aria-label={mode === 'weekly' ? 'Previous week' : 'Previous month'}
                onClick={() => shift(-1)}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="min-w-[10rem] text-center">
                <p className="text-sm font-bold text-ink-900">{range.label}</p>
                <p className="text-xs text-ink-500">
                  {formatDate(range.from)} to {formatDate(range.to)}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={mode === 'weekly' ? 'Next week' : 'Next month'}
                onClick={() => shift(1)}
                disabled={!canGoNext}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
          <p className="text-xs text-ink-500">Class: Grade 7 – Section A</p>
        </div>
      </Card>

      {/* Student summary */}
      <Card className="min-w-0 p-4 sm:p-5">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Avatar name={student.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold text-ink-900">{student.name}</p>
            <p className="truncate text-sm text-ink-500">
              {student.studentId} · Parent: {student.parentName}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={verified ? 'success' : 'warning'} dot>
              {verified ? 'Verified' : 'Pending'}
            </Badge>
            {hasAnyData ? (
              <Badge tone={metrics.overall.tone} dot>
                {metrics.overall.label} · {pct(metrics.overall.score)}
              </Badge>
            ) : (
              <Badge tone="neutral">No data in range</Badge>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attendance"
          value={metrics.attendance.total ? pct(metrics.attendance.percent) : '–'}
          icon={<CalendarCheck className="h-5 w-5" />}
          tone="success"
          hint={`${metrics.attendance.present} of ${metrics.attendance.total} days present`}
        />
        <StatCard
          label="Homework"
          value={metrics.homework.total ? pct(metrics.homework.percent) : '–'}
          icon={<BookOpen className="h-5 w-5" />}
          tone="primary"
          hint={`${metrics.homework.completed} of ${metrics.homework.total} tasks done`}
        />
        <StatCard
          label="Average marks"
          value={rangeMarks.length ? pct(metrics.marks.average) : '–'}
          icon={<BarChart3 className="h-5 w-5" />}
          tone="info"
          hint={`${rangeMarks.length} ${rangeMarks.length === 1 ? 'assessment' : 'assessments'}`}
        />
        <StatCard
          label="Overall"
          value={hasAnyData ? pct(metrics.overall.score) : '–'}
          icon={<TrendingUp className="h-5 w-5" />}
          tone={hasAnyData ? metrics.overall.tone : 'primary'}
          hint={hasAnyData ? metrics.overall.label : 'Nothing recorded'}
        />
      </div>

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
        {/* Subject performance */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Subject performance</CardTitle>
            <span className="text-xs text-ink-500">{range.label}</span>
          </CardHeader>
          <CardBody className="pb-5">
            {metrics.marks.subjects.length > 0 ? (
              <SubjectBar data={metrics.marks.subjects} />
            ) : (
              <EmptyState
                icon={<BarChart3 className="h-6 w-6" />}
                title="No marks in this period"
                description="Record test marks in Homework & Marks to see subject performance."
              />
            )}
          </CardBody>
        </Card>

        {/* Engagement */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Engagement</CardTitle>
          </CardHeader>
          <CardBody className="space-y-5 pb-5">
            <MeterRow
              label="Attendance"
              value={metrics.attendance.percent}
              hasData={metrics.attendance.total > 0}
              detail={`${metrics.attendance.present} present, ${metrics.attendance.absent} absent`}
            />
            <MeterRow
              label="Homework completion"
              value={metrics.homework.percent}
              hasData={metrics.homework.total > 0}
              detail={`${metrics.homework.completed} of ${metrics.homework.total} tasks completed`}
            />
            <MeterRow
              label="Average marks"
              value={metrics.marks.average}
              hasData={rangeMarks.length > 0}
              detail={`${rangeMarks.length} ${rangeMarks.length === 1 ? 'assessment' : 'assessments'} in this period`}
            />
            {attendanceRecords.length > 0 ? (
              <div>
                <p className="mb-2 text-xs font-semibold text-ink-500">Daily attendance</p>
                <div className="flex flex-wrap gap-1.5">
                  {attendanceRecords.map((record) => (
                    <span
                      key={record.id}
                      title={`${formatDate(record.date)}: ${record.status}`}
                      className={cn(
                        'inline-flex min-w-[3.1rem] flex-col items-center rounded-lg px-2 py-1 text-[10px] font-semibold leading-tight',
                        record.status === 'present'
                          ? 'bg-success-50 text-success-600'
                          : 'bg-danger-50 text-danger-600',
                      )}
                    >
                      <span>{formatDayShort(record.date)}</span>
                      <span className="font-medium opacity-80">{formatDateShort(record.date)}</span>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </CardBody>
        </Card>
      </div>

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
        {/* Homework */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Homework</CardTitle>
            <span className="text-xs text-ink-500">
              {metrics.homework.completed}/{metrics.homework.total} completed
            </span>
          </CardHeader>
          <CardBody className="pb-5">
            {rangeHomework.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">No homework due in this period.</p>
            ) : (
              <ul className="divide-y divide-ink-100">
                {rangeHomework.map((item) => {
                  const done = item.completedStudentIds.includes(studentId);
                  return (
                    <li key={item.id} className="flex min-w-0 items-center gap-3 py-3">
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                          done ? 'bg-success-50 text-success-600' : 'bg-warning-50 text-warning-600',
                        )}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-900">{item.title}</p>
                        <p className="truncate text-xs text-ink-500">
                          {item.subject} · Due {formatDateShort(item.dueDate)}
                        </p>
                      </div>
                      <Badge tone={done ? 'success' : 'warning'}>{done ? 'Done' : 'Pending'}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        {/* Marks */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Test marks</CardTitle>
            <span className="text-xs text-ink-500">
              {rangeMarks.length} {rangeMarks.length === 1 ? 'record' : 'records'}
            </span>
          </CardHeader>
          <CardBody className="pb-5">
            {rangeMarks.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">No test marks in this period.</p>
            ) : (
              <ul className="divide-y divide-ink-100">
                {rangeMarks.map((mark) => {
                  const percent = Math.round((mark.score / mark.total) * 100);
                  return (
                    <li key={mark.id} className="flex min-w-0 items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-900">{mark.subject}</p>
                        <p className="truncate text-xs text-ink-500">
                          {mark.assessment} · {formatDateShort(mark.date)}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-ink-900">
                        {mark.score}/{mark.total}
                      </span>
                      <Badge tone={percentTone(percent)}>{percent}%</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Feedback + send */}
      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Staff feedback</CardTitle>
          </CardHeader>
          <CardBody className="pb-5">
            {studentRemarks.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">
                No remarks yet. Add one in Homework &amp; Marks.
              </p>
            ) : (
              <ul className="space-y-3">
                {studentRemarks.slice(0, 3).map((remark) => (
                  <li key={remark.id} className="rounded-2xl bg-ink-50 px-4 py-3">
                    <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-800">
                      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
                      <span className="min-w-0">{remark.text}</span>
                    </p>
                    <p className="mt-1.5 pl-6 text-xs text-ink-500">
                      {remark.createdBy} · {formatDate(remark.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Send report to parent</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4 pb-5">
            <p className="text-sm text-ink-600">
              Sends this {range.label} report to {student.parentName} on WhatsApp ({student.whatsapp}).
            </p>
            {latestRemark ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ink-200 px-4 py-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-primary-600"
                  checked={includeFeedback}
                  onChange={(event) => setIncludeFeedback(event.target.checked)}
                />
                <span className="min-w-0 text-sm text-ink-700">
                  <span className="font-semibold text-ink-900">Include latest staff feedback</span>
                  <span className="mt-0.5 block truncate text-xs text-ink-500">{latestRemark.text}</span>
                </span>
              </label>
            ) : null}
            {!verified ? (
              <p className="rounded-xl bg-warning-50 px-3 py-2 text-xs font-medium text-warning-600">
                This parent&apos;s WhatsApp number is not verified yet.
              </p>
            ) : null}
            {!hasAnyData ? (
              <p className="rounded-xl bg-ink-50 px-3 py-2 text-xs text-ink-500">
                There is no attendance, homework or marks data in this period, so there is nothing to send.
              </p>
            ) : null}
            <Button
              fullWidth
              leftIcon={<Send className="h-4 w-4" />}
              disabled={!hasAnyData || customInvalid}
              onClick={() => setConfirmOpen(true)}
            >
              Send Report to Parent
            </Button>
          </CardBody>
        </Card>
      </div>

      {/* Class overview */}
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Class overview</CardTitle>
          <span className="text-xs text-ink-500">{range.label}</span>
        </CardHeader>
        <CardBody className="pb-3">
          <ul className="divide-y divide-ink-100">
            {classOverview.map(({ student: item, metrics: row }) => {
              const rowHasData = row.attendance.total > 0 || row.homework.total > 0 || row.marks.subjects.length > 0;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentId(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={cn(
                      'flex w-full min-w-0 flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-2 py-3 text-left transition hover:bg-ink-50 focus-ring',
                      item.id === studentId && 'bg-primary-50/60',
                    )}
                  >
                    <Avatar name={item.name} size="sm" />
                    <span className="min-w-0 flex-1 basis-40">
                      <span className="block truncate text-sm font-semibold text-ink-900">{item.name}</span>
                      <span className="block truncate text-xs text-ink-500">{item.studentId}</span>
                    </span>
                    <span className="flex items-center gap-3 text-xs text-ink-600">
                      <span title="Attendance">A {row.attendance.total ? pct(row.attendance.percent) : '–'}</span>
                      <span title="Homework">H {row.homework.total ? pct(row.homework.percent) : '–'}</span>
                      <span title="Marks">M {row.marks.subjects.length ? pct(row.marks.average) : '–'}</span>
                    </span>
                    {rowHasData ? (
                      <Badge tone={row.overall.tone}>{row.overall.label}</Badge>
                    ) : (
                      <Badge tone="neutral">No data</Badge>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </CardBody>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Send progress report?"
        description={`To ${student.parentName} · ${student.name}`}
        icon={<Send className="h-5 w-5" />}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button leftIcon={<Send className="h-4 w-4" />} onClick={handleSend}>
              Confirm and Send
            </Button>
          </>
        }
      >
        <WhatsAppPanel type="Report" content={messageContent} />
      </Modal>
    </div>
  );
}
