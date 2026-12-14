import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CalendarX2,
  Check,
  CheckCheck,
  Clock,
  Eye,
  FileText,
  MoreVertical,
  RotateCw,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { StatCard } from '@/components/ui/StatCard';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput, Select } from '@/components/ui/Field';
import { useErpStore } from '@/store/useErpStore';
import { messageStats } from '@/store/selectors';
import { formatDateTime } from '@/lib/dates';
import { MESSAGE_TYPES } from '@/data/constants';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/cn';
import type { Message, MessageStatus, MessageType } from '@/types';
import type { LucideIcon } from 'lucide-react';

const PAGE_SIZE = 10;

const typeIcon: Record<MessageType, LucideIcon> = {
  Homework: BookOpen,
  Announcement: Bell,
  Reminder: Clock,
  'Absent Alert': CalendarX2,
  'Test Marks': BarChart3,
  Report: FileText,
};

const statusMeta: Record<
  MessageStatus,
  { label: string; tone: 'success' | 'primary' | 'danger'; icon: LucideIcon }
> = {
  delivered: { label: 'Delivered', tone: 'success', icon: CheckCheck },
  sent: { label: 'Sent', tone: 'primary', icon: Check },
  failed: { label: 'Failed', tone: 'danger', icon: XCircle },
};

type RangeFilter = 'all' | '7' | '30' | 'month';

export default function MessageHistory() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const messages = useErpStore((state) => state.messages);
  const students = useErpStore((state) => state.students);
  const retryMessage = useErpStore((state) => state.retryMessage);

  const [search, setSearch] = useState('');
  const [range, setRange] = useState<RangeFilter>('all');
  const [type, setType] = useState<'All' | MessageType>('All');
  const [status, setStatus] = useState<'all' | MessageStatus>('all');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const studentMap = useMemo(() => {
    const map = new Map(students.map((student) => [student.id, student]));
    return (id: string) => map.get(id);
  }, [students]);

  useEffect(() => {
    const typeParam = searchParams.get('type');
    if (typeParam && (MESSAGE_TYPES as string[]).includes(typeParam)) {
      setType(typeParam as MessageType);
    }
    const statusParam = searchParams.get('status');
    if (statusParam === 'sent' || statusParam === 'delivered' || statusParam === 'failed') {
      setStatus(statusParam);
    }
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [search, range, type, status]);

  const filtered = useMemo(() => {
    const now = new Date();
    const cutoff =
      range === 'all'
        ? null
        : range === 'month'
          ? new Date(now.getFullYear(), now.getMonth(), 1)
          : new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate() - (range === '7' ? 6 : 29),
            );
    const term = search.trim().toLowerCase();

    return [...messages]
      .filter((message) => {
        if (type !== 'All' && message.type !== type) return false;
        if (status !== 'all' && message.status !== status) return false;
        if (cutoff && new Date(message.createdAt) < cutoff) return false;
        if (!term) return true;
        const student = studentMap(message.studentId);
        const haystack = [
          student?.name,
          student?.parentName,
          student?.studentId,
          message.content,
          message.senderName,
          message.type,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(term);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [messages, type, status, range, search, studentMap]);

  const stats = messageStats({ messages: filtered });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectedMessage = selectedId
    ? messages.find((message) => message.id === selectedId) ?? null
    : null;
  const selectedStudent = selectedMessage ? studentMap(selectedMessage.studentId) : undefined;

  const handleRetry = (message: Message) => {
    retryMessage(message.id);
    toast('Message retried', 'success', `Delivery to ${studentMap(message.studentId)?.parentName ?? 'parent'} succeeded.`);
  };

  const clearStatus = () => {
    setStatus('all');
    const next = new URLSearchParams(searchParams);
    next.delete('status');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Message History"
        subtitle="View and manage all sent messages, their status and delivery details"
      />

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,0.9fr))]">
          <SearchInput
            wrapperClassName="sm:col-span-2 xl:col-span-1"
            value={search}
            placeholder="Search student, parent or message…"
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Select
              className="pl-9"
              value={range}
              onChange={(event) => setRange(event.target.value as RangeFilter)}
              aria-label="Date range"
            >
              <option value="all">All time</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="month">This month</option>
            </Select>
          </div>
          <Select value="grade-7" aria-label="Class" disabled>
            <option value="grade-7">Class: Grade 7</option>
          </Select>
          <Select value="A" aria-label="Section" disabled>
            <option value="A">Section: A</option>
          </Select>
          <Select
            value={type}
            aria-label="Message type"
            onChange={(event) => setType(event.target.value as 'All' | MessageType)}
          >
            <option value="All">Type: All</option>
            {MESSAGE_TYPES.map((messageType) => (
              <option key={messageType} value={messageType}>
                {messageType}
              </option>
            ))}
          </Select>
        </div>

        {status !== 'all' ? (
          <div className="mt-3 flex items-center gap-2">
            <Badge tone={status === 'failed' ? 'danger' : status === 'sent' ? 'primary' : 'success'}>
              Status: {statusMeta[status].label}
            </Badge>
            <button
              type="button"
              onClick={clearStatus}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-500 transition hover:bg-ink-50 hover:text-ink-800"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        ) : null}
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Messages"
          value={stats.total}
          tone="primary"
          icon={<Send className="h-5 w-5" />}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
        <StatCard
          label="Delivered"
          value={stats.delivered}
          tone="success"
          icon={<CheckCheck className="h-5 w-5" />}
          hint={`${stats.deliveredPercent}%`}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
        <StatCard
          label="Sent"
          value={stats.sent}
          tone="info"
          icon={<Check className="h-5 w-5" />}
          hint={`${stats.sentPercent}%`}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
        <StatCard
          label="Failed"
          value={stats.failed}
          tone="danger"
          icon={<XCircle className="h-5 w-5" />}
          hint={`${stats.failedPercent}%`}
          className="flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-ink-100 px-4 py-4 sm:px-5">
          <h2 className="text-base font-bold text-ink-900">All Messages</h2>
          <p className="text-xs text-ink-500">
            {filtered.length} message{filtered.length === 1 ? '' : 's'} matching your filters
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Send className="h-5 w-5" />}
            title="No messages found"
            description="Try changing the search term or filters, or send a new message."
            action={
              <Button onClick={() => navigate('/messages/send')} leftIcon={<Send className="h-4 w-4" />}>
                Send Message
              </Button>
            }
          />
        ) : (
          <>
            <div className="hidden xl:block">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="table-head">
                    <th className="w-12 px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Parent</th>
                    <th className="px-4 py-3 font-semibold">Message Type</th>
                    <th className="px-4 py-3 font-semibold">Sender</th>
                    <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {rows.map((message, index) => {
                    const student = studentMap(message.studentId);
                    const Icon = typeIcon[message.type];
                    const meta = statusMeta[message.status];
                    const StatusIcon = meta.icon;
                    return (
                      <tr key={message.id} className="transition hover:bg-ink-50/60">
                        <td className="px-4 py-3 text-ink-500">
                          {(safePage - 1) * PAGE_SIZE + index + 1}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/messages/preview/${message.studentId}`}
                            className="flex items-center gap-2.5 rounded-lg transition hover:text-primary-700"
                          >
                            <Avatar name={student?.name ?? 'Student'} size="sm" />
                            <span className="font-semibold text-ink-900">
                              {student?.name ?? 'Unknown'}
                            </span>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-ink-600">{student?.parentName ?? '—'}</td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-2 text-ink-700">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            {message.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-ink-600">{message.senderName}</td>
                        <td className="px-4 py-3 text-ink-500">{formatDateTime(message.createdAt)}</td>
                        <td className="px-4 py-3">
                          <Badge tone={meta.tone}>
                            <StatusIcon className="h-3.5 w-3.5" />
                            {meta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            {message.status === 'failed' ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRetry(message)}
                                leftIcon={<RotateCw className="h-3.5 w-3.5" />}
                              >
                                Retry
                              </Button>
                            ) : null}
                            <button
                              type="button"
                              aria-label={`Message options for ${student?.name ?? 'student'}`}
                              onClick={() => setSelectedId(message.id)}
                              className="rounded-lg p-1.5 text-ink-400 transition hover:bg-white hover:text-ink-700 focus-ring"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink-100 xl:hidden">
              {rows.map((message) => {
                const student = studentMap(message.studentId);
                const Icon = typeIcon[message.type];
                const meta = statusMeta[message.status];
                const StatusIcon = meta.icon;
                return (
                  <div key={message.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar name={student?.name ?? 'Student'} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">
                            {student?.name ?? 'Unknown'}
                          </p>
                          <p className="truncate text-xs text-ink-400">
                            {student?.parentName ?? '—'}
                          </p>
                        </div>
                      </div>
                      <Badge tone={meta.tone}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {meta.label}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-ink-500">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {message.type}
                      <span className="text-ink-300">·</span>
                      <span className="truncate">{formatDateTime(message.createdAt)}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-500">
                      {message.content}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-ink-400">By {message.senderName}</span>
                      <div className="flex items-center gap-1.5">
                        {message.status === 'failed' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRetry(message)}
                            leftIcon={<RotateCw className="h-3.5 w-3.5" />}
                          >
                            Retry
                          </Button>
                        ) : null}
                        <button
                          type="button"
                          aria-label={`Message options for ${student?.name ?? 'student'}`}
                          onClick={() => setSelectedId(message.id)}
                          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-50 hover:text-ink-700 focus-ring"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Pagination
              page={safePage}
              pageSize={PAGE_SIZE}
              total={filtered.length}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <Modal
        open={Boolean(selectedMessage)}
        onClose={() => setSelectedId(null)}
        title="Message details"
        description={
          selectedStudent
            ? `${selectedStudent.name} · ${selectedStudent.parentName}`
            : 'Message information'
        }
        icon={<Eye className="h-5 w-5" />}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedId(null)}>
              Close
            </Button>
            {selectedMessage?.status === 'failed' ? (
              <Button
                onClick={() => handleRetry(selectedMessage)}
                leftIcon={<RotateCw className="h-4 w-4" />}
              >
                Retry
              </Button>
            ) : null}
            <Button
              variant="soft"
              onClick={() => {
                if (!selectedMessage) return;
                navigate(`/messages/preview/${selectedMessage.studentId}`);
              }}
            >
              View conversation
            </Button>
          </>
        }
      >
        {selectedMessage ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusMeta[selectedMessage.status].tone}>
                {statusMeta[selectedMessage.status].label}
              </Badge>
              <Badge tone="neutral">{selectedMessage.type}</Badge>
              <Badge tone="neutral">Attempts: {selectedMessage.attempts}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-ink-400">Sender</p>
                <p className="mt-0.5 font-semibold text-ink-800">{selectedMessage.senderName}</p>
              </div>
              <div>
                <p className="text-ink-400">Sent</p>
                <p className="mt-0.5 font-semibold text-ink-800">
                  {formatDateTime(selectedMessage.createdAt)}
                </p>
              </div>
            </div>
            <div className={cn('rounded-xl bg-ink-50 px-4 py-3')}>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-700">
                {selectedMessage.content}
              </p>
              {selectedMessage.attachmentName ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-500">
                  <FileText className="h-3.5 w-3.5" />
                  {selectedMessage.attachmentName}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
