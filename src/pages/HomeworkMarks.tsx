import { useMemo, useRef, useState } from 'react';
import { addDays } from 'date-fns';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  MoreVertical,
  Plus,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { DateField } from '@/components/ui/DateField';
import { EmptyState } from '@/components/ui/EmptyState';
import { useErpStore } from '@/store/useErpStore';
import { demoClassLabel, selectClassStudents } from '@/store/selectors';
import { formatDate, formatDateShort, latestSchoolDay, toISODate, todayISO } from '@/lib/dates';
import { SUBJECTS } from '@/data/constants';
import { toast } from '@/lib/toast';
import type { Homework } from '@/types';

type TabId = 'homework' | 'marks' | 'remarks';

type PendingDelete =
  | { kind: 'homework'; id: string; label: string }
  | { kind: 'mark'; id: string; label: string }
  | { kind: 'remark'; id: string; label: string };

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'];

const subjectOptions = SUBJECTS.map((subject) => ({ value: subject, label: subject }));

function percentTone(pct: number): 'success' | 'warning' | 'danger' {
  if (pct >= 80) return 'success';
  if (pct >= 60) return 'warning';
  return 'danger';
}

function SectionHeading({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        {icon}
      </span>
      <div>
        <h2 className="text-base font-bold text-ink-900">{title}</h2>
        <p className="text-xs text-ink-500">{subtitle}</p>
      </div>
    </div>
  );
}

export default function HomeworkMarks() {
  const students = useErpStore((state) => state.students);
  const homework = useErpStore((state) => state.homework);
  const marks = useErpStore((state) => state.marks);
  const remarks = useErpStore((state) => state.remarks);
  const addHomework = useErpStore((state) => state.addHomework);
  const deleteHomework = useErpStore((state) => state.deleteHomework);
  const setHomeworkStatus = useErpStore((state) => state.setHomeworkStatus);
  const addMark = useErpStore((state) => state.addMark);
  const deleteMark = useErpStore((state) => state.deleteMark);
  const addRemark = useErpStore((state) => state.addRemark);
  const deleteRemark = useErpStore((state) => state.deleteRemark);

  const classStudents = selectClassStudents({ students });

  const [tab, setTab] = useState<TabId>('homework');
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [menuHomework, setMenuHomework] = useState<Homework | null>(null);

  // Homework form
  const [hwSubject, setHwSubject] = useState('Mathematics');
  const [hwTask, setHwTask] = useState('');
  const [hwDue, setHwDue] = useState(toISODate(addDays(new Date(), 3)));
  const [hwAttachment, setHwAttachment] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAllHomework, setShowAllHomework] = useState(false);

  // Marks form
  const [markStudentId, setMarkStudentId] = useState(classStudents[0]?.id ?? '');
  const [markSubject, setMarkSubject] = useState('Mathematics');
  const [markAssessment, setMarkAssessment] = useState('');
  const [markScore, setMarkScore] = useState('');
  const [markTotal, setMarkTotal] = useState('30');
  const [markDate, setMarkDate] = useState(toISODate(latestSchoolDay()));
  const [showAllMarks, setShowAllMarks] = useState(false);

  // Remarks form
  const [remarkStudentId, setRemarkStudentId] = useState(classStudents[1]?.id ?? classStudents[0]?.id ?? '');
  const [remarkText, setRemarkText] = useState('');
  const [showAllRemarks, setShowAllRemarks] = useState(false);

  const studentById = useMemo(() => {
    const map = new Map(students.map((student) => [student.id, student]));
    return (id: string) => map.get(id);
  }, [students]);

  const sortedHomework = useMemo(
    () => [...homework].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [homework],
  );
  const visibleHomework = showAllHomework ? sortedHomework : sortedHomework.slice(0, 5);

  const sortedMarks = useMemo(
    () => [...marks].sort((a, b) => b.date.localeCompare(a.date)),
    [marks],
  );
  const visibleMarks = showAllMarks ? sortedMarks : sortedMarks.slice(0, 6);
  const classAverage = useMemo(() => {
    if (marks.length === 0) return 0;
    const sum = marks.reduce((total, mark) => total + (mark.score / mark.total) * 100, 0);
    return Math.round(sum / marks.length);
  }, [marks]);

  const sortedRemarks = useMemo(
    () => [...remarks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [remarks],
  );
  const visibleRemarks = showAllRemarks ? sortedRemarks : sortedRemarks.slice(0, 5);

  const markStudent = classStudents.find((student) => student.id === markStudentId) ?? classStudents[0];
  const selectedRemarkStudent =
    classStudents.find((student) => student.id === remarkStudentId) ?? classStudents[0];

  const markPct = useMemo(() => {
    const score = Number(markScore);
    const total = Number(markTotal);
    if (markScore === '' || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0) {
      return null;
    }
    return Math.round((score / total) * 100);
  }, [markScore, markTotal]);

  const handleAttachment = (file: File | undefined | null) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const allowed = ALLOWED_EXTENSIONS.some((extension) => lower.endsWith(extension));
    if (!allowed) {
      toast('Unsupported file type', 'error', 'Upload a PDF, JPG, PNG or DOC file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast('File is too large', 'error', 'Attachments must be 10 MB or smaller.');
      return;
    }
    setHwAttachment(file.name);
  };

  const resetHomeworkForm = () => {
    setHwSubject('Mathematics');
    setHwTask('');
    setHwDue(toISODate(addDays(new Date(), 3)));
    setHwAttachment(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const submitHomework = () => {
    const text = hwTask.trim();
    if (!text) {
      toast('Add homework details', 'error', 'Describe the task before assigning it.');
      return;
    }
    if (!hwDue) {
      toast('Choose a due date', 'error');
      return;
    }
    const firstLine = text.split('\n')[0].trim();
    const title = firstLine.length > 70 ? `${firstLine.slice(0, 67)}…` : firstLine;
    addHomework({
      subject: hwSubject,
      title,
      description: text,
      dueDate: hwDue,
      attachmentName: hwAttachment,
    });
    toast('Homework assigned', 'success', `${hwSubject} homework added for ${demoClassLabel()}.`);
    resetHomeworkForm();
  };

  const submitMark = () => {
    const score = Number(markScore);
    const total = Number(markTotal);
    if (!markStudent) {
      toast('Select a student', 'error');
      return;
    }
    if (!markAssessment.trim()) {
      toast('Add a test name', 'error', 'For example, Unit Test 2.');
      return;
    }
    if (!markTotal || total <= 0) {
      toast('Total marks must be greater than zero', 'error');
      return;
    }
    if (markScore === '' || !Number.isFinite(score)) {
      toast('Enter the marks obtained', 'error');
      return;
    }
    if (score < 0 || score > total) {
      toast('Marks are out of range', 'error', `Enter a score between 0 and ${total}.`);
      return;
    }
    const result = addMark({
      studentId: markStudent.id,
      subject: markSubject,
      assessment: markAssessment.trim(),
      score,
      total,
      date: markDate,
    });
    if (!result.ok) {
      toast('Could not save marks', 'error', result.error);
      return;
    }
    toast('Marks saved', 'success', `${markStudent.name} scored ${score} / ${total}.`);
    setMarkScore('');
    setMarkAssessment('');
  };

  const submitRemark = () => {
    if (!selectedRemarkStudent) {
      toast('Select a student', 'error');
      return;
    }
    if (!remarkText.trim()) {
      toast('Write a remark', 'error', 'Add feedback before saving.');
      return;
    }
    addRemark(selectedRemarkStudent.id, remarkText.trim());
    toast('Remark added', 'success', `Feedback saved for ${selectedRemarkStudent.name}.`);
    setRemarkText('');
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === 'homework') {
      deleteHomework(pendingDelete.id);
      toast('Homework deleted', 'success');
    } else if (pendingDelete.kind === 'mark') {
      deleteMark(pendingDelete.id);
      toast('Marks deleted', 'success');
    } else {
      deleteRemark(pendingDelete.id);
      toast('Remark deleted', 'success');
    }
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Homework & Marks"
        subtitle="Assign homework, record marks and add remarks"
      />

      <Tabs
        fullWidth
        className="sm:max-w-2xl"
        value={tab}
        onChange={(id) => setTab(id as TabId)}
        items={[
          { id: 'homework', label: 'Homework', icon: <BookOpen className="h-4 w-4" /> },
          { id: 'marks', label: 'Marks', icon: <BarChart3 className="h-4 w-4" /> },
          { id: 'remarks', label: 'Remarks', icon: <MessageSquare className="h-4 w-4" /> },
        ]}
      />

      {tab === 'homework' ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={<Plus className="h-5 w-5" />}
              title="Assign Homework"
              subtitle="Create and share homework with a class"
            />

            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Class" htmlFor="hw-class" required>
                  <Select id="hw-class" value="grade-7" disabled>
                    <option value="grade-7">Grade 7</option>
                  </Select>
                </Field>
                <Field label="Section" htmlFor="hw-section" required>
                  <Select id="hw-section" value="A" disabled>
                    <option value="A">A</option>
                  </Select>
                </Field>
              </div>

              <Field label="Subject" htmlFor="hw-subject" required>
                <Select
                  id="hw-subject"
                  value={hwSubject}
                  onChange={(event) => setHwSubject(event.target.value)}
                  options={subjectOptions}
                />
              </Field>

              <Field label="Task / Homework" htmlFor="hw-task" required>
                <Textarea
                  id="hw-task"
                  value={hwTask}
                  maxLength={500}
                  placeholder="e.g. Complete exercises 1 to 12 from the algebra practice sheet."
                  onChange={(event) => setHwTask(event.target.value)}
                  className="min-h-[112px]"
                />
                <p className="mt-1 text-right text-xs text-ink-400">{hwTask.length} / 500</p>
              </Field>

              <Field label="Due Date" htmlFor="hw-due" required>
                <DateField
                  id="hw-due"
                  value={hwDue}
                  min={todayISO()}
                  onChange={setHwDue}
                />
              </Field>

              <div>
                <p className="field-label">
                  Attachment <span className="font-normal text-ink-400">(Optional)</span>
                </p>
                {hwAttachment ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50/50 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-primary-600" />
                      <span className="truncate text-sm font-medium text-ink-800">{hwAttachment}</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove attachment"
                      onClick={() => {
                        setHwAttachment(undefined);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="rounded-lg p-1 text-ink-400 transition hover:bg-white hover:text-danger-600 focus-ring"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      handleAttachment(event.dataTransfer.files?.[0]);
                    }}
                    className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink-300 bg-ink-50/60 px-4 py-6 text-center transition hover:border-primary-300 hover:bg-primary-50/40"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="sr-only"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(event) => handleAttachment(event.target.files?.[0])}
                    />
                    <Upload className="h-5 w-5 text-primary-500" />
                    <p className="text-xs text-ink-500">
                      Drag and drop a file here, or click to{' '}
                      <span className="font-semibold text-primary-700 underline">browse</span>
                    </p>
                    <p className="text-[11px] text-ink-400">PDF, JPG, PNG or DOC (Max 10 MB)</p>
                  </label>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Button variant="outline" onClick={resetHomeworkForm}>
                Cancel
              </Button>
              <Button onClick={submitHomework} leftIcon={<Check className="h-4 w-4" />}>
                Submit
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-5">
              <SectionHeading
                icon={<Clock className="h-5 w-5" />}
                title="Recent Homework"
                subtitle={`Recently assigned homework for ${demoClassLabel()}`}
              />
              {sortedHomework.length > 5 ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 whitespace-nowrap"
                  onClick={() => setShowAllHomework((value) => !value)}
                >
                  {showAllHomework ? 'Show less' : 'View All'}
                </Button>
              ) : null}
            </div>

            {visibleHomework.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title="No homework yet"
                description="Assign your first homework using the form."
              />
            ) : (
              <div className="divide-y divide-ink-100 px-2 pb-2">
                {visibleHomework.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-ink-50/60">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="min-w-0 flex-1 text-sm font-semibold leading-snug text-ink-900">
                          {item.title}
                        </p>
                        <Badge tone={item.status === 'active' ? 'success' : 'neutral'}>
                          {item.status === 'active' ? 'Active' : 'Completed'}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">
                        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-primary-400 align-middle" />
                        {item.subject}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-400">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Due: {formatDate(item.dueDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Options for ${item.title}`}
                      onClick={() => setMenuHomework(item)}
                      className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white hover:text-ink-700 focus-ring"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {tab === 'marks' ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={<BarChart3 className="h-5 w-5" />}
              title="Record Test Marks"
              subtitle="Add subject-wise test scores for a student"
            />

            <div className="mt-5 space-y-4">
              <Field label="Student" htmlFor="mark-student" required>
                <Select
                  id="mark-student"
                  value={markStudent?.id ?? ''}
                  onChange={(event) => setMarkStudentId(event.target.value)}
                  options={classStudents.map((student) => ({
                    value: student.id,
                    label: `${student.name} · ${student.studentId}`,
                  }))}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Subject" htmlFor="mark-subject" required>
                  <Select
                    id="mark-subject"
                    value={markSubject}
                    onChange={(event) => setMarkSubject(event.target.value)}
                    options={subjectOptions}
                  />
                </Field>
                <Field label="Date" htmlFor="mark-date" required>
                  <DateField
                    id="mark-date"
                    value={markDate}
                    max={todayISO()}
                    onChange={setMarkDate}
                  />
                </Field>
              </div>

              <Field label="Test / Assessment" htmlFor="mark-assessment" required>
                <Input
                  id="mark-assessment"
                  value={markAssessment}
                  placeholder="e.g. Unit Test 2"
                  maxLength={60}
                  onChange={(event) => setMarkAssessment(event.target.value)}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Marks Obtained" htmlFor="mark-score" required>
                  <Input
                    id="mark-score"
                    type="number"
                    min={0}
                    value={markScore}
                    placeholder="e.g. 24"
                    onChange={(event) => setMarkScore(event.target.value)}
                  />
                </Field>
                <Field label="Total Marks" htmlFor="mark-total" required>
                  <Input
                    id="mark-total"
                    type="number"
                    min={1}
                    value={markTotal}
                    onChange={(event) => setMarkTotal(event.target.value)}
                  />
                </Field>
              </div>

              {markPct !== null ? (
                <div className="flex items-center justify-between rounded-xl bg-primary-50 px-4 py-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-primary-800">
                    <CheckCircle2 className="h-4 w-4" />
                    Calculated percentage
                  </span>
                  <span className="text-lg font-extrabold text-primary-700">{markPct}%</span>
                </div>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                onClick={() => {
                  setMarkScore('');
                  setMarkAssessment('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={submitMark} leftIcon={<Check className="h-4 w-4" />}>
                Submit Marks
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-5">
              <SectionHeading
                icon={<BarChart3 className="h-5 w-5" />}
                title="Recent Test Marks"
                subtitle={`Latest scores recorded for ${demoClassLabel()}`}
              />
              <Badge tone="primary">Avg {classAverage}%</Badge>
            </div>

            {visibleMarks.length === 0 ? (
              <EmptyState
                icon={<BarChart3 className="h-5 w-5" />}
                title="No marks recorded"
                description="Record a test score using the form."
              />
            ) : (
              <div className="divide-y divide-ink-100 px-2 pb-2">
                {visibleMarks.map((mark) => {
                  const student = studentById(mark.studentId);
                  const pct = Math.round((mark.score / mark.total) * 100);
                  return (
                    <div key={mark.id} className="flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-ink-50/60">
                      <Avatar name={student?.name ?? 'Student'} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-ink-900">
                            {student?.name ?? 'Unknown student'}
                          </p>
                          <Badge tone={percentTone(pct)}>
                            {mark.score} / {mark.total} ({pct}%)
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-ink-500">
                          {mark.assessment} · {mark.subject}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {formatDateShort(mark.date)} · {mark.createdBy}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete marks for ${student?.name ?? 'student'}`}
                        onClick={() =>
                          setPendingDelete({
                            kind: 'mark',
                            id: mark.id,
                            label: `${mark.assessment} (${mark.subject}) for ${student?.name ?? 'student'}`,
                          })
                        }
                        className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white hover:text-danger-600 focus-ring"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {sortedMarks.length > 6 ? (
              <div className="border-t border-ink-100 px-5 py-3 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllMarks((value) => !value)}
                  className="text-xs font-semibold text-primary-700 hover:underline"
                >
                  {showAllMarks ? 'Show recent only' : `View all ${sortedMarks.length} records`}
                </button>
              </div>
            ) : null}
          </Card>
        </div>
      ) : null}

      {tab === 'remarks' ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={<MessageSquare className="h-5 w-5" />}
              title="Add Remark"
              subtitle="Write feedback for a student's report"
            />

            <div className="mt-5 space-y-4">
              <Field label="Student" htmlFor="remark-student" required>
                <Select
                  id="remark-student"
                  value={selectedRemarkStudent?.id ?? ''}
                  onChange={(event) => setRemarkStudentId(event.target.value)}
                  options={classStudents.map((student) => ({
                    value: student.id,
                    label: `${student.name} · ${student.studentId}`,
                  }))}
                />
              </Field>

              <Field label="Remark" htmlFor="remark-text" required>
                <Textarea
                  id="remark-text"
                  value={remarkText}
                  maxLength={300}
                  placeholder="e.g. Aarav is regular in class, participates actively and submits homework on time."
                  onChange={(event) => setRemarkText(event.target.value)}
                  className="min-h-[130px]"
                />
                <p className="mt-1 text-right text-xs text-ink-400">{remarkText.length} / 300</p>
              </Field>

              <div className="rounded-xl bg-ink-50 px-4 py-3 text-xs text-ink-500">
                Remarks appear in the student&apos;s report and can be sent to the parent in the weekly
                update.
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Button variant="outline" onClick={() => setRemarkText('')}>
                Cancel
              </Button>
              <Button onClick={submitRemark} leftIcon={<Send className="h-4 w-4" />}>
                Save Remark
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-5">
              <SectionHeading
                icon={<MessageSquare className="h-5 w-5" />}
                title="Recent Remarks"
                subtitle="Feedback added for students in this class"
              />
              <Badge tone="neutral">{remarks.length}</Badge>
            </div>

            {visibleRemarks.length === 0 ? (
              <EmptyState
                icon={<MessageSquare className="h-5 w-5" />}
                title="No remarks yet"
                description="Add feedback using the form."
              />
            ) : (
              <div className="space-y-2 px-3 pb-3">
                {visibleRemarks.map((remark) => {
                  const student = studentById(remark.studentId);
                  return (
                    <div key={remark.id} className="rounded-xl border border-ink-100 bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar name={student?.name ?? 'Student'} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink-900">
                              {student?.name ?? 'Unknown student'}
                            </p>
                            <p className="text-[11px] text-ink-400">
                              {remark.createdBy} · {formatDateShort(remark.createdAt)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Delete remark for ${student?.name ?? 'student'}`}
                          onClick={() =>
                            setPendingDelete({
                              kind: 'remark',
                              id: remark.id,
                              label: `remark for ${student?.name ?? 'student'}`,
                            })
                          }
                          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-danger-50 hover:text-danger-600 focus-ring"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-600">
                        {remark.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {sortedRemarks.length > 5 ? (
              <div className="border-t border-ink-100 px-5 py-3 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllRemarks((value) => !value)}
                  className="text-xs font-semibold text-primary-700 hover:underline"
                >
                  {showAllRemarks ? 'Show recent only' : `View all ${sortedRemarks.length} remarks`}
                </button>
              </div>
            ) : null}
          </Card>
        </div>
      ) : null}

      <Modal
        open={Boolean(menuHomework)}
        onClose={() => setMenuHomework(null)}
        title="Homework options"
        description={menuHomework?.title}
        icon={<FileText className="h-5 w-5" />}
        size="sm"
        footer={
          <Button variant="outline" onClick={() => setMenuHomework(null)}>
            Close
          </Button>
        }
      >
        <div className="space-y-2">
          {menuHomework ? (
            <button
              type="button"
              onClick={() => {
                const nextStatus = menuHomework.status === 'active' ? 'completed' : 'active';
                setHomeworkStatus(menuHomework.id, nextStatus);
                toast(
                  nextStatus === 'completed' ? 'Marked as completed' : 'Reopened homework',
                  'success',
                );
                setMenuHomework(null);
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-ink-100 px-4 py-3 text-left text-sm font-semibold text-ink-700 transition hover:border-primary-200 hover:bg-primary-50/60"
            >
              <CheckCircle2 className="h-4 w-4 text-success-600" />
              {menuHomework.status === 'active' ? 'Mark as completed' : 'Mark as active'}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              if (!menuHomework) return;
              setPendingDelete({
                kind: 'homework',
                id: menuHomework.id,
                label: menuHomework.title,
              });
              setMenuHomework(null);
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-ink-100 px-4 py-3 text-left text-sm font-semibold text-danger-600 transition hover:border-danger-200 hover:bg-danger-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete homework
          </button>
        </div>
      </Modal>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title={`Delete ${pendingDelete?.kind ?? 'item'}?`}
        description="This action cannot be undone in this demo."
        icon={<Trash2 className="h-5 w-5" />}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="rounded-xl bg-ink-50 px-4 py-3 text-sm text-ink-600">
          {pendingDelete?.label}
        </p>
      </Modal>
    </div>
  );
}
