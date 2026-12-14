import type {
  AttendanceRecord,
  DemoData,
  Homework,
  Mark,
  Message,
  MessageStatus,
  Student,
  VerificationStatus,
} from '@/types';
import { DEMO_CLASS_ID, DEMO_SECTION } from '@/data/constants';
import {
  formatDate,
  formatDayShort,
  isoToDate,
  schoolWeek,
  toISODate,
  withinRange,
} from '@/lib/dates';

export function demoClassLabel(): string {
  return 'Grade 7 – Section A';
}

export function parentGroupLabel(): string {
  return 'Grade 7 – A Parents';
}

export function isDemoClassStudent(student: Student): boolean {
  return student.classId === DEMO_CLASS_ID && student.section === DEMO_SECTION;
}

export function selectClassStudents(data: Pick<DemoData, 'students'>): Student[] {
  return data.students.filter(isDemoClassStudent);
}

export function selectStudent(data: Pick<DemoData, 'students'>, id: string): Student | undefined {
  return data.students.find((student) => student.id === id);
}

export function verificationStatus(student: Student): VerificationStatus {
  return student.consent && student.numberVerified ? 'Verified' : 'Pending';
}

export function latestAttendanceDate(data: Pick<DemoData, 'attendance'>): string | null {
  if (data.attendance.length === 0) return null;
  return data.attendance.reduce((latest, record) => (record.date > latest ? record.date : latest), '');
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  percent: number;
}

export function attendanceSummaryForDate(
  data: Pick<DemoData, 'attendance' | 'students'>,
  date: string,
): AttendanceSummary {
  const students = selectClassStudents(data);
  const studentIds = new Set(students.map((student) => student.id));
  const records = data.attendance.filter(
    (record) => record.date === date && studentIds.has(record.studentId),
  );
  const present = records.filter((record) => record.status === 'present').length;
  const absent = records.filter((record) => record.status === 'absent').length;
  const total = records.length || students.length;
  return {
    total,
    present,
    absent,
    percent: total === 0 ? 0 : Math.round((present / total) * 1000) / 10,
  };
}

export function absentStudentsForDate(
  data: Pick<DemoData, 'attendance' | 'students'>,
  date: string,
): Student[] {
  const absentIds = new Set(
    data.attendance.filter((record) => record.date === date && record.status === 'absent').map((record) => record.studentId),
  );
  return selectClassStudents(data).filter((student) => absentIds.has(student.id));
}

export interface MessageStats {
  total: number;
  delivered: number;
  sent: number;
  failed: number;
  deliveredPercent: number;
  sentPercent: number;
  failedPercent: number;
}

export function messageStats(data: Pick<DemoData, 'messages'>): MessageStats {
  const count = (status: MessageStatus) =>
    data.messages.filter((message) => message.status === status).length;
  const delivered = count('delivered');
  const sent = count('sent');
  const failed = count('failed');
  const total = data.messages.length;
  const pct = (value: number) => (total === 0 ? 0 : Math.round((value / total) * 1000) / 10);
  return {
    total,
    delivered,
    sent,
    failed,
    deliveredPercent: pct(delivered),
    sentPercent: pct(sent),
    failedPercent: pct(failed),
  };
}

export interface AttendancePoint {
  date: string;
  label: string;
  percent: number;
  present: number;
  total: number;
  hasData: boolean;
}

export function weeklyAttendanceSeries(
  data: Pick<DemoData, 'attendance' | 'students'>,
  anchor: Date = new Date(),
): AttendancePoint[] {
  return schoolWeek(anchor).map((day) => {
    const date = toISODate(day);
    const summary = attendanceSummaryForDate(data, date);
    return {
      date,
      label: formatDayShort(day),
      percent: summary.percent,
      present: summary.present,
      total: summary.total,
      hasData: data.attendance.some((record) => record.date === date),
    };
  });
}

export interface MessageGroup {
  key: string;
  title: string;
  subtitle: string;
  preview: string;
  type: Message['type'];
  status: MessageStatus;
  createdAt: string;
  count: number;
  messageIds: string[];
  studentIds: string[];
}

export function groupMessages(data: Pick<DemoData, 'messages' | 'students'>, limit = 5): MessageGroup[] {
  const sorted = [...data.messages].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const groups = new Map<string, MessageGroup>();

  sorted.forEach((message) => {
    const key = message.batchId ?? message.id;
    if (groups.has(key)) {
      const group = groups.get(key)!;
      group.count += 1;
      group.messageIds.push(message.id);
      if (!group.studentIds.includes(message.studentId)) group.studentIds.push(message.studentId);
      return;
    }
    const student = selectStudent(data, message.studentId);
    const title =
      message.batchId && message.batchId.startsWith('batch')
        ? parentGroupLabel()
        : student?.name ?? 'Parent';
    groups.set(key, {
      key,
      title,
      subtitle: student ? `${student.name} · ${student.parentName}` : message.type,
      preview: message.content.replace(/\s+/g, ' ').trim(),
      type: message.type,
      status: message.status,
      createdAt: message.createdAt,
      count: 1,
      messageIds: [message.id],
      studentIds: [message.studentId],
    });
  });

  return Array.from(groups.values()).slice(0, limit);
}

export interface SubjectMark {
  subject: string;
  percent: number;
}

export interface ReportMetrics {
  attendance: AttendanceSummary;
  homework: {
    total: number;
    completed: number;
    percent: number;
    pending: Homework | null;
  };
  marks: {
    average: number;
    subjects: SubjectMark[];
  };
  overall: {
    score: number;
    label: 'On Track' | 'Needs Attention' | 'At Risk';
    tone: 'success' | 'warning' | 'danger';
  };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function reportMetrics(
  data: Pick<DemoData, 'students' | 'attendance' | 'homework' | 'marks'>,
  studentId: string,
  from: string,
  to: string,
): ReportMetrics {
  const attendanceRecords = data.attendance.filter(
    (record) =>
      record.studentId === studentId && withinRange(record.date, from, to),
  );
  const present = attendanceRecords.filter((record) => record.status === 'present').length;
  const attendanceTotal = attendanceRecords.length;
  const attendancePercent =
    attendanceTotal === 0 ? 0 : Math.round((present / attendanceTotal) * 1000) / 10;

  const rangeHomework = data.homework.filter(
    (item) => item.classId === DEMO_CLASS_ID && withinRange(item.dueDate, from, to),
  );
  const completed = rangeHomework.filter((item) =>
    item.completedStudentIds.includes(studentId),
  ).length;
  const homeworkPercent =
    rangeHomework.length === 0 ? 0 : Math.round((completed / rangeHomework.length) * 1000) / 10;

  const pending =
    [...data.homework]
      .filter(
        (item) =>
          item.classId === DEMO_CLASS_ID &&
          item.status === 'active' &&
          !item.completedStudentIds.includes(studentId),
      )
      .sort((a, b) => (a.dueDate < b.dueDate ? 1 : -1))[0] ?? null;

  const rangeMarks: Mark[] = data.marks.filter(
    (mark) => mark.studentId === studentId && withinRange(mark.date, from, to),
  );
  const subjectNames = Array.from(new Set(rangeMarks.map((mark) => mark.subject)));
  const subjects = subjectNames.map((subject) => ({
    subject,
    percent: average(
      rangeMarks.filter((mark) => mark.subject === subject).map((mark) => (mark.score / mark.total) * 100),
    ),
  }));
  const marksAverage = average(rangeMarks.map((mark) => (mark.score / mark.total) * 100));

  const weightParts: Array<{ value: number; weight: number }> = [];
  if (attendanceTotal > 0) weightParts.push({ value: attendancePercent, weight: 0.4 });
  if (rangeHomework.length > 0) weightParts.push({ value: homeworkPercent, weight: 0.3 });
  if (rangeMarks.length > 0) weightParts.push({ value: marksAverage, weight: 0.3 });
  const weightSum = weightParts.reduce((sum, part) => sum + part.weight, 0);
  const overallScore =
    weightSum === 0
      ? 0
      : Math.round(
          (weightParts.reduce((sum, part) => sum + part.value * part.weight, 0) / weightSum) * 10,
        ) / 10;

  const label: ReportMetrics['overall']['label'] =
    overallScore >= 85 ? 'On Track' : overallScore >= 70 ? 'Needs Attention' : 'At Risk';
  const tone = label === 'On Track' ? 'success' : label === 'Needs Attention' ? 'warning' : 'danger';

  return {
    attendance: {
      total: attendanceTotal,
      present,
      absent: attendanceTotal - present,
      percent: attendancePercent,
    },
    homework: {
      total: rangeHomework.length,
      completed,
      percent: homeworkPercent,
      pending,
    },
    marks: { average: marksAverage, subjects },
    overall: { score: overallScore, label, tone },
  };
}

export function attendanceDateLabel(date: string): string {
  return formatDate(isoToDate(date));
}

export function sortMessages(messages: Message[]): Message[] {
  return [...messages].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function attendanceForStudentOnDate(
  data: Pick<DemoData, 'attendance'>,
  studentId: string,
  date: string,
): AttendanceRecord | undefined {
  return data.attendance.find((record) => record.studentId === studentId && record.date === date);
}
