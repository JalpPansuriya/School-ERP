import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarX2,
  Check,
  CheckCheck,
  MessageCircle,
  Send,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { WhatsAppPhone } from '@/components/domain/WhatsAppPreview';
import { useErpStore } from '@/store/useErpStore';
import { demoClassLabel, messageStats, verificationStatus } from '@/store/selectors';
import { formatDateTime } from '@/lib/dates';
import { cn } from '@/lib/cn';

export default function MessagePreview() {
  const { studentId = '' } = useParams();
  const navigate = useNavigate();

  const students = useErpStore((state) => state.students);
  const messages = useErpStore((state) => state.messages);

  const student = students.find((entry) => entry.id === studentId);

  const studentMessages = useMemo(
    () =>
      messages
        .filter((message) => message.studentId === studentId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [messages, studentId],
  );

  const stats = messageStats({ messages: studentMessages });
  const verified = student ? verificationStatus(student) : 'Pending';
  const lastMessage = studentMessages[0];

  if (!student) {
    return (
      <div className="space-y-5">
        <PageHeader title="WhatsApp Preview" subtitle="Conversation preview" />
        <Card>
          <EmptyState
            icon={<User className="h-5 w-5" />}
            title="Student not found"
            description="This student may have been deleted from the demo workspace."
            action={
              <Button onClick={() => navigate('/messages')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to history
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="WhatsApp Preview"
        subtitle={`Messages sent from Bright Future School to the parent of ${student.name}.`}
        actions={
          <Button
            variant="outline"
            onClick={() => navigate('/messages')}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to history
          </Button>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <Avatar name={student.name} size="xl" />
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-ink-900">{student.name}</h2>
                  <p className="text-sm text-ink-500">
                    {demoClassLabel()} · {student.studentId}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone={verified === 'Verified' ? 'success' : 'warning'}>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {verified}
                    </Badge>
                    <Badge tone="neutral">{studentMessages.length} messages</Badge>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => navigate(`/messages/send?student=${student.id}`)}
                leftIcon={<Send className="h-4 w-4" />}
                className="shrink-0"
              >
                Send message
              </Button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-ink-100 px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-ink-400">Parent</p>
                <p className="mt-1 text-sm font-semibold text-ink-900">{student.parentName}</p>
              </div>
              <div className="rounded-xl border border-ink-100 px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-ink-400">
                  WhatsApp number
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                  <MessageCircle className="h-3.5 w-3.5 text-success-600" />
                  {student.whatsapp}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Total', value: stats.total, icon: Send, tone: 'text-primary-600 bg-primary-50' },
                {
                  label: 'Delivered',
                  value: stats.delivered,
                  icon: CheckCheck,
                  tone: 'text-success-600 bg-success-50',
                },
                { label: 'Sent', value: stats.sent, icon: Check, tone: 'text-sky-600 bg-sky-50' },
                {
                  label: 'Failed',
                  value: stats.failed,
                  icon: XCircle,
                  tone: 'text-danger-600 bg-danger-50',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-xl bg-ink-50/70 px-3 py-2.5">
                    <span
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-lg',
                        item.tone,
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <p className="mt-1.5 text-lg font-extrabold leading-none text-ink-900">
                      {item.value}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-500">{item.label}</p>
                  </div>
                );
              })}
            </div>

            {lastMessage ? (
              <p className="mt-4 text-xs text-ink-400">
                Last message {formatDateTime(lastMessage.createdAt)} · {lastMessage.senderName}
              </p>
            ) : null}
          </Card>

          <Card className="p-5 sm:p-6">
            <h3 className="text-sm font-bold text-ink-900">Recent conversation</h3>
            <p className="text-xs text-ink-500">
              Latest messages sent to {student.parentName} for {student.name}.
            </p>

            {studentMessages.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={<MessageCircle className="h-5 w-5" />}
                  title="No messages yet"
                  description="Send a message to start this conversation."
                  action={
                    <Button
                      onClick={() => navigate(`/messages/send?student=${student.id}`)}
                      leftIcon={<Send className="h-4 w-4" />}
                    >
                      Send message
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="mt-3 divide-y divide-ink-100">
                {studentMessages.slice(0, 5).map((message) => (
                  <div key={message.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone="neutral">{message.type}</Badge>
                        <span className="text-[11px] text-ink-400">
                          {formatDateTime(message.createdAt)}
                        </span>
                      </div>
                      {message.status === 'failed' ? (
                        <AlertCircle className="h-4 w-4 text-danger-500" />
                      ) : message.status === 'sent' ? (
                        <Check className="h-4 w-4 text-ink-400" />
                      ) : (
                        <CheckCheck className="h-4 w-4 text-sky-500" />
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-600">
                      {message.content}
                    </p>
                    {message.attachmentName ? (
                      <p className="mt-1 text-[11px] text-primary-700">{message.attachmentName}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="flex items-start gap-2 rounded-xl bg-primary-50/70 px-4 py-3 text-xs text-primary-800">
            <CalendarX2 className="mt-0.5 h-4 w-4 shrink-0" />
            This is a simulated WhatsApp conversation for the demo workspace. No real messages are
            sent.
          </div>
        </div>

        <WhatsAppPhone messages={studentMessages} student={student} className="xl:sticky xl:top-6" />
      </div>
    </div>
  );
}
