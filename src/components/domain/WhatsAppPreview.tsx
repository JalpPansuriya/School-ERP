import type { Message, MessageStatus, MessageType, Student } from '@/types';
import { LogoMark } from '@/components/ui/Logo';
import { cn } from '@/lib/cn';
import { formatTime, relativeDayLabel } from '@/lib/dates';
import {
  AlertCircle,
  BadgeCheck,
  BarChart3,
  BatteryFull,
  Bell,
  BookOpen,
  CalendarX2,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  Clock,
  FileText,
  Mic,
  MoreVertical,
  Paperclip,
  Signal,
  Smile,
  Wifi,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const typeTheme: Record<
  MessageType,
  { icon: LucideIcon; label: string; accent: string; header: string }
> = {
  Homework: {
    icon: BookOpen,
    label: 'Homework Update',
    accent: 'text-primary-600',
    header: 'bg-primary-50',
  },
  Announcement: {
    icon: Bell,
    label: 'Announcement',
    accent: 'text-sky-600',
    header: 'bg-sky-50',
  },
  Reminder: {
    icon: Clock,
    label: 'Reminder',
    accent: 'text-warning-600',
    header: 'bg-warning-50',
  },
  'Absent Alert': {
    icon: CalendarX2,
    label: 'Absent Alert',
    accent: 'text-danger-600',
    header: 'bg-danger-50',
  },
  'Test Marks': {
    icon: BarChart3,
    label: 'Test Marks',
    accent: 'text-success-600',
    header: 'bg-success-50',
  },
  Report: {
    icon: FileText,
    label: 'Report',
    accent: 'text-primary-600',
    header: 'bg-primary-50',
  },
};

function StatusMark({ status, className }: { status: MessageStatus; className?: string }) {
  if (status === 'failed') {
    return <AlertCircle className={cn('h-3 w-3 text-danger-500', className)} />;
  }
  if (status === 'sent') {
    return <Check className={cn('h-3 w-3 text-ink-400', className)} />;
  }
  return <CheckCheck className={cn('h-3 w-3 text-sky-500', className)} />;
}

function AttachmentChip({ name }: { name: string }) {
  return (
    <span className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-black/5 px-2 py-1 text-[10px] font-medium text-ink-600">
      <FileText className="h-3 w-3 shrink-0" />
      <span className="truncate">{name}</span>
    </span>
  );
}

export function ChatHeader({ student }: { student?: Student }) {
  return (
    <div className="flex items-center gap-2 border-b border-ink-100 bg-white px-3 py-2.5">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-50">
        <LogoMark className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 truncate text-[11px] font-bold text-ink-900">
          Bright Future School
          <BadgeCheck className="h-3 w-3 shrink-0 text-sky-500" />
        </p>
        <p className="truncate text-[9px] text-ink-400">
          {student ? `To ${student.parentName}` : 'School Notifications'}
        </p>
      </div>
      <MoreVertical className="h-3.5 w-3.5 text-ink-400" />
    </div>
  );
}

export function ChatBubble({
  message,
  className,
}: {
  message: Pick<Message, 'type' | 'content' | 'createdAt' | 'status' | 'attachmentName'>;
  className?: string;
}) {
  const theme = typeTheme[message.type];
  const Icon = theme.icon;
  return (
    <div
      className={cn(
        'max-w-[90%] overflow-hidden rounded-xl rounded-tl-sm bg-white shadow-sm',
        className,
      )}
    >
      <div className={cn('flex items-center gap-1.5 px-2.5 py-1.5', theme.header)}>
        <Icon className={cn('h-3.5 w-3.5', theme.accent)} />
        <span className={cn('text-[10px] font-bold', theme.accent)}>{theme.label}</span>
      </div>
      <div className="px-2.5 pb-1.5 pt-1">
        <p className="whitespace-pre-line text-[11px] leading-relaxed text-ink-700">
          {message.content}
        </p>
        {message.attachmentName ? <AttachmentChip name={message.attachmentName} /> : null}
        <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-ink-400">
          {formatTime(message.createdAt)}
          <StatusMark status={message.status} />
        </div>
      </div>
    </div>
  );
}

const chatBackground = {
  backgroundColor: '#EFEAE2',
  backgroundImage:
    'radial-gradient(rgba(120, 100, 80, 0.045) 1px, transparent 1px), radial-gradient(rgba(120, 100, 80, 0.03) 1px, transparent 1px)',
  backgroundSize: '18px 18px, 24px 24px',
  backgroundPosition: '0 0, 9px 9px',
} as const;

export function WhatsAppPanel({
  type,
  content,
  attachmentName,
  className,
}: {
  type: MessageType;
  content: string;
  attachmentName?: string;
  className?: string;
}) {
  const theme = typeTheme[type];
  const Icon = theme.icon;
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-ink-200 bg-white', className)}>
      <ChatHeader />
      <div className="px-4 py-5" style={chatBackground}>
        <div className="mb-3 flex justify-center">
          <span className="rounded-md bg-white/80 px-2 py-0.5 text-[9px] font-semibold text-ink-500 shadow-sm">
            Today
          </span>
        </div>
        <div className="ml-auto max-w-[94%] rounded-xl rounded-tr-sm bg-[#DCF8C6] px-3 py-2.5 shadow-sm">
          <div className={cn('mb-1 flex items-center gap-1.5 text-[10px] font-bold', theme.accent)}>
            <Icon className="h-3.5 w-3.5" />
            {theme.label}
          </div>
          <p className="whitespace-pre-line text-[11px] leading-relaxed text-ink-800">
            {content.trim() || 'Your message preview will appear here.'}
          </p>
          {attachmentName ? <AttachmentChip name={attachmentName} /> : null}
          <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-ink-500/80">
            {formatTime(new Date())}
            <CheckCheck className="h-3 w-3 text-sky-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function WhatsAppPhone({
  messages,
  student,
  className,
}: {
  messages: Message[];
  student?: Student;
  className?: string;
}) {
  const chronological = [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let lastLabel = '';

  return (
    <div className={cn('mx-auto w-full max-w-[360px]', className)}>
      <div className="overflow-hidden rounded-[36px] border-[8px] border-ink-900 bg-white shadow-pop">
        <div className="flex items-center justify-between bg-white px-5 pb-1 pt-2 text-[10px] font-semibold text-ink-800">
          <span>10:24</span>
          <span className="flex items-center gap-1">
            <Signal className="h-3 w-3" />
            <Wifi className="h-3 w-3" />
            <BatteryFull className="h-3.5 w-3.5" />
          </span>
        </div>
        <ChatHeader student={student} />
        <div
          className="flex h-[380px] flex-col gap-2 overflow-y-auto px-3 py-3"
          style={chatBackground}
        >
          {chronological.length === 0 ? (
            <div className="m-auto rounded-lg bg-white/80 px-3 py-2 text-center text-[10px] text-ink-500 shadow-sm">
              No messages yet. Messages sent to this parent will appear here.
            </div>
          ) : (
            chronological.map((message) => {
              const label = relativeDayLabel(message.createdAt);
              const showLabel = label !== lastLabel;
              lastLabel = label;
              return (
                <div key={message.id} className="flex flex-col gap-2">
                  {showLabel ? (
                    <div className="flex justify-center">
                      <span className="rounded-md bg-white/80 px-2 py-0.5 text-[9px] font-semibold text-ink-500 shadow-sm">
                        {label}
                      </span>
                    </div>
                  ) : null}
                  <ChatBubble message={message} />
                </div>
              );
            })
          )}
        </div>
        <div className="flex items-center gap-1.5 border-t border-ink-100 bg-[#F0F2F5] px-2 py-2">
          <Smile className="h-4 w-4 shrink-0 text-ink-400" />
          <div className="flex-1 rounded-full bg-white px-3 py-1.5 text-[10px] text-ink-400">
            Message
          </div>
          <Paperclip className="h-4 w-4 shrink-0 text-ink-400" />
          <Camera className="h-4 w-4 shrink-0 text-ink-400" />
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
            <Mic className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function ChatBackButton() {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-ink-500">
      <ChevronLeft className="h-3.5 w-3.5" />
    </span>
  );
}
