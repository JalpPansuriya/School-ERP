import { CheckCircle2, Clock3, Pencil, Phone, Send, UserRound } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useErpStore } from '@/store/useErpStore';
import { demoClassLabel } from '@/store/selectors';
import type { Student } from '@/types';
import { formatDate } from '@/lib/dates';
import { toast } from '@/lib/toast';

interface StudentDetailProps {
  student: Student | null;
  open: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: (student: Student) => void;
  onSend: (student: Student) => void;
}

export function StudentDetail({ student, open, isAdmin, onClose, onEdit, onSend }: StudentDetailProps) {
  const attendance = useErpStore((state) => state.attendance);
  const marks = useErpStore((state) => state.marks);
  const messages = useErpStore((state) => state.messages);
  const remarks = useErpStore((state) => state.remarks);

  if (!student) return null;

  const records = attendance.filter((record) => record.studentId === student.id);
  const present = records.filter((record) => record.status === 'present').length;
  const attendancePercent = records.length
    ? Math.round((present / records.length) * 1000) / 10
    : 0;
  const studentMarks = marks.filter((mark) => mark.studentId === student.id);
  const averageMarks = studentMarks.length
    ? Math.round(
        (studentMarks.reduce((sum, mark) => sum + (mark.score / mark.total) * 100, 0) /
          studentMarks.length) *
          10,
      ) / 10
    : 0;
  const messageCount = messages.filter((message) => message.studentId === student.id).length;
  const latestRemark = remarks
    .filter((remark) => remark.studentId === student.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
  const verified = student.consent && student.numberVerified;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Student details"
      description="Profile, parent contact and activity"
      icon={<UserRound className="h-5 w-5" />}
      footer={
        <>
          <Button
            variant="outline"
            leftIcon={<Pencil className="h-4 w-4" />}
            onClick={() => onEdit(student)}
            className={!isAdmin ? 'hidden' : ''}
          >
            Edit
          </Button>
          <Button leftIcon={<Send className="h-4 w-4" />} onClick={() => onSend(student)}>
            Send message
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center">
        <Avatar name={student.name} size="xl" />
        <h3 className="mt-3 text-xl font-extrabold text-ink-900">{student.name}</h3>
        <p className="text-sm text-ink-500">
          {student.studentId} · {demoClassLabel()}
        </p>
        <div className="mt-2">
          <Badge tone={verified ? 'success' : 'warning'}>
            {verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
            {verified ? 'Verified' : 'Pending'}
          </Badge>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2">
        {[
          { label: 'Attendance', value: `${attendancePercent}%` },
          { label: 'Avg marks', value: `${averageMarks}%` },
          { label: 'Messages', value: messageCount },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-ink-50 px-2 py-3 text-center">
            <p className="text-lg font-extrabold text-ink-900">{item.value}</p>
            <p className="text-[11px] font-medium text-ink-500">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-1">
        <div className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-ink-50">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">Parent</span>
          <span className="text-sm font-semibold text-ink-800">{student.parentName}</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-ink-50">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">WhatsApp</span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(student.whatsapp).catch(() => undefined);
              toast('Number copied', 'info', student.whatsapp);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            {student.whatsapp}
          </button>
        </div>
        <div className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-ink-50">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">Consent</span>
          <Badge tone={student.consent ? 'success' : 'warning'}>
            {student.consent ? 'Given' : 'Missing'}
          </Badge>
        </div>
        <div className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-ink-50">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">Added</span>
          <span className="text-sm font-medium text-ink-700">{formatDate(student.createdAt)}</span>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-primary-100 bg-primary-50/50 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-700">Latest staff remark</p>
        {latestRemark ? (
          <>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{latestRemark.text}</p>
            <p className="mt-2 text-[11px] font-medium text-ink-400">
              {latestRemark.createdBy} · {formatDate(latestRemark.createdAt.slice(0, 10))}
            </p>
          </>
        ) : (
          <p className="mt-1.5 text-sm text-ink-500">No remark added yet.</p>
        )}
      </div>
    </Drawer>
  );
}
