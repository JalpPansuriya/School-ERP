import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { addDays } from 'date-fns';
import {
  Check,
  Eye,
  FileText,
  Send,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Field, Select, Textarea } from '@/components/ui/Field';
import { WhatsAppPanel } from '@/components/domain/WhatsAppPreview';
import { useErpStore } from '@/store/useErpStore';
import { demoClassLabel, selectClassStudents } from '@/store/selectors';
import {
  BULK_MESSAGE_TYPES,
  MAX_MESSAGE_LENGTH,
  MESSAGE_TYPES,
} from '@/data/constants';
import {
  absentAlertContent,
  announcementContent,
  homeworkMessageContent,
  marksMessageContent,
  reminderContent,
  reportMessageContent,
} from '@/lib/templates';
import { formatDate, latestSchoolDay, toISODate } from '@/lib/dates';
import { toast } from '@/lib/toast';
import type { MessageType, Student } from '@/types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'];

function contentFor(type: MessageType, student: Student | undefined): string {
  if (type === 'Announcement') return announcementContent();
  if (type === 'Reminder') return reminderContent();
  if (type === 'Absent Alert') {
    return student ? absentAlertContent(student, toISODate(latestSchoolDay())) : '';
  }
  if (type === 'Test Marks') {
    return student
      ? marksMessageContent({
          student,
          subject: 'Mathematics',
          assessment: 'Unit Test 2',
          score: 24,
          total: 30,
        })
      : '';
  }
  if (type === 'Report') {
    return student
      ? reportMessageContent({
          student,
          rangeLabel: 'This Week',
          attendancePercent: 97,
          attendancePresent: 29,
          attendanceTotal: 30,
          homeworkPercent: 90,
          homeworkCompleted: 9,
          homeworkTotal: 10,
          averageMarks: 85,
          feedback: 'Keep up the consistent effort and participation in class.',
        })
      : '';
  }
  if (type === 'Homework') {
    return student
      ? homeworkMessageContent({
          student,
          subject: 'Mathematics',
          title: 'Algebra Practice – Set 2',
          dueDate: toISODate(addDays(new Date(), 3)),
        })
      : `Dear Parents,

The Mathematics homework (Algebra Practice – Set 2) has been assigned for ${demoClassLabel()}. Please ensure your child completes it and submits it by ${formatDate(toISODate(addDays(new Date(), 3)))}.

Thank you,
Bright Future School`;
  }
  return '';
}

export default function SendMessage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const students = useErpStore((state) => state.students);
  const sendMessages = useErpStore((state) => state.sendMessages);
  const classStudents = selectClassStudents({ students });

  const requestedStudent = searchParams.get('student');
  const initialStudent =
    classStudents.find((student) => student.id === requestedStudent) ?? classStudents[0];

  const [mode, setMode] = useState<'single' | 'bulk'>(requestedStudent ? 'single' : 'bulk');
  const [studentId, setStudentId] = useState(initialStudent?.id ?? '');
  const [type, setType] = useState<MessageType>('Homework');
  const [content, setContent] = useState(() =>
    contentFor('Homework', requestedStudent ? initialStudent : undefined),
  );
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedStudent =
    classStudents.find((student) => student.id === studentId) ?? classStudents[0];

  useEffect(() => {
    if (!requestedStudent) return;
    if (classStudents.some((student) => student.id === requestedStudent)) {
      setMode('single');
      setStudentId(requestedStudent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedStudent]);

  useEffect(() => {
    setContent(contentFor(type, mode === 'single' ? selectedStudent : undefined));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, mode, studentId]);

  const typeOptions = (mode === 'bulk' ? BULK_MESSAGE_TYPES : MESSAGE_TYPES).map((value) => ({
    value,
    label: value,
  }));

  const switchMode = (nextMode: 'single' | 'bulk') => {
    setMode(nextMode);
    if (nextMode === 'bulk' && !BULK_MESSAGE_TYPES.includes(type)) {
      setType('Homework');
    }
  };

  const handleFile = (file: File | undefined | null) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((extension) => lower.endsWith(extension))) {
      toast('Unsupported file type', 'error', 'Upload a PDF, JPG, PNG or DOC file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast('File is too large', 'error', 'Attachments must be 10 MB or smaller.');
      return;
    }
    setAttachmentName(file.name);
  };

  const recipients =
    mode === 'single' ? (selectedStudent ? [selectedStudent] : []) : classStudents;

  const handleSend = () => {
    if (!content.trim()) {
      toast('Write a message', 'error', 'The message cannot be empty.');
      return;
    }
    if (recipients.length === 0) {
      toast('No recipients', 'error');
      return;
    }
    const result = sendMessages({
      studentIds: recipients.map((student) => student.id),
      type,
      content,
      attachmentName,
    });
    if (!result.ok) {
      toast('Could not send message', 'error', result.error);
      return;
    }
    toast(
      mode === 'bulk' ? 'Messages sent' : 'Message sent',
      'success',
      `${result.count} WhatsApp message${result.count === 1 ? '' : 's'} delivered to parents.`,
    );
    navigate('/messages');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Send Message"
        subtitle="Send announcements, homework, reminders and updates to students and parents"
      />

      <Tabs
        fullWidth
        className="sm:max-w-md"
        value={mode}
        onChange={(id) => switchMode(id as 'single' | 'bulk')}
        items={[
          { id: 'single', label: 'Single', icon: <User className="h-4 w-4" /> },
          { id: 'bulk', label: 'Bulk', icon: <Users className="h-4 w-4" /> },
        ]}
      />

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
        <Card className="min-w-0 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <Send className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink-900">Compose Message</h2>
              <p className="text-xs text-ink-500">
                Select recipients, message type and write your message
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="field-label">Send To</p>
              <div
                className={
                  mode === 'bulk'
                    ? 'grid gap-3 sm:grid-cols-3'
                    : 'grid gap-3 sm:grid-cols-[0.8fr_1.2fr]'
                }
              >
                <Field htmlFor="send-class" required>
                  <Select id="send-class" value="grade-7" disabled>
                    <option value="grade-7">Grade 7</option>
                  </Select>
                </Field>
                {mode === 'bulk' ? (
                  <Field htmlFor="send-section" required>
                    <Select id="send-section" value="A" disabled>
                      <option value="A">Section A</option>
                    </Select>
                  </Field>
                ) : (
                  <Field htmlFor="send-student" required>
                    <Select
                      id="send-student"
                      value={selectedStudent?.id ?? ''}
                      onChange={(event) => setStudentId(event.target.value)}
                      options={classStudents.map((student) => ({
                        value: student.id,
                        label: `${student.name} · ${student.studentId}`,
                      }))}
                    />
                  </Field>
                )}
              </div>
            </div>

            <Field label="Message Type" htmlFor="send-type" required>
              <Select
                id="send-type"
                value={type}
                onChange={(event) => setType(event.target.value as MessageType)}
                options={typeOptions}
              />
            </Field>

            <Field
              label="Message"
              htmlFor="send-content"
              required
              hint={
                mode === 'single'
                  ? `Private academic updates stay single-only.`
                  : `Bulk sends support Homework, Announcement and Reminder only.`
              }
            >
              <Textarea
                id="send-content"
                value={content}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(event) => setContent(event.target.value)}
                className="min-h-[190px]"
              />
              <p className="mt-1 text-right text-xs text-ink-400">
                {content.length} / {MAX_MESSAGE_LENGTH}
              </p>
            </Field>

            <div>
              <p className="field-label">
                Add Attachment <span className="font-normal text-ink-400">(Optional)</span>
              </p>
              {attachmentName ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50/50 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-primary-600" />
                    <span className="truncate text-sm font-medium text-ink-800">
                      {attachmentName}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() => {
                      setAttachmentName(undefined);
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
                    handleFile(event.dataTransfer.files?.[0]);
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink-300 bg-ink-50/60 px-4 py-6 text-center transition hover:border-primary-300 hover:bg-primary-50/40"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="sr-only"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(event) => handleFile(event.target.files?.[0])}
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
        </Card>

        <Card className="min-w-0 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <Eye className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink-900">Message Preview</h2>
              <p className="text-xs text-ink-500">See how the message will look for recipients</p>
            </div>
          </div>

          <WhatsAppPanel
            className="mt-5"
            type={type}
            content={content}
            attachmentName={attachmentName}
          />

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/60 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary-600 shadow-sm">
                <Users className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-900">Recipients</p>
                <p className="truncate text-xs text-ink-500">
                  {mode === 'bulk'
                    ? `${demoClassLabel()} (${recipients.length} parents)`
                    : selectedStudent
                      ? `${selectedStudent.name} · ${selectedStudent.parentName}`
                      : 'No student selected'}
                </p>
              </div>
            </div>
            <Badge tone="primary">{recipients.length}</Badge>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Button variant="outline" onClick={() => navigate('/messages')}>
              Cancel
            </Button>
            <Button onClick={handleSend} leftIcon={<Send className="h-4 w-4" />}>
              Confirm and Send
            </Button>
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-400">
            <Check className="h-3.5 w-3.5 text-success-500" />
            Messages are simulated and delivered instantly in this demo.
          </p>
        </Card>
      </div>
    </div>
  );
}
