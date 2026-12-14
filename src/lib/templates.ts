import type { MessageType, Student } from '@/types';
import { formatDate } from '@/lib/dates';

export function classLabel(): string {
  return 'Grade 7 – Section A';
}

export function parentGroupLabel(): string {
  return 'Grade 7 – A Parents';
}

export function absentAlertContent(student: Student, dateISO: string): string {
  return `Dear Parent,

${student.name} (${classLabel()}) was absent today, ${formatDate(dateISO)}.
Please ensure regular attendance.

Bright Future School`;
}

export function homeworkMessageContent(input: {
  student: Student;
  subject: string;
  title: string;
  dueDate: string;
}): string {
  return `Dear Parent,

The ${input.subject} homework (${input.title}) has been assigned for ${classLabel()}. Please ensure ${input.student.name.split(' ')[0]} completes it and submits it by ${formatDate(input.dueDate)}.

Thank you,
Bright Future School`;
}

export function homeworkBulkContent(input: {
  subject: string;
  title: string;
  dueDate: string;
  student?: Student;
}): string {
  if (input.student) {
    return homeworkMessageContent({ student: input.student, ...input });
  }
  return `Dear Parents,

The ${input.subject} homework (${input.title}) has been assigned for ${classLabel()}. Please ensure your child completes it and submits it by ${formatDate(input.dueDate)}.

Thank you,
Bright Future School`;
}

export function marksMessageContent(input: {
  student: Student;
  subject: string;
  assessment: string;
  score: number;
  total: number;
}): string {
  const percent = Math.round((input.score / input.total) * 100);
  return `Test Result – ${input.assessment}
Student: ${input.student.name}
Class: ${classLabel()}
Subject: ${input.subject}
Marks: ${input.score} / ${input.total} (${percent}%)

Keep up the good work!`;
}

export function reportMessageContent(input: {
  student: Student;
  rangeLabel: string;
  attendancePercent: number;
  attendancePresent: number;
  attendanceTotal: number;
  homeworkPercent: number;
  homeworkCompleted: number;
  homeworkTotal: number;
  averageMarks: number;
  feedback?: string | null;
}): string {
  return `Progress Report – ${input.rangeLabel}
Student: ${input.student.name}
Class: ${classLabel()}
Attendance: ${input.attendancePercent}% (${input.attendancePresent}/${input.attendanceTotal} days)
Homework completion: ${input.homeworkPercent}% (${input.homeworkCompleted}/${input.homeworkTotal} tasks)
Average marks: ${input.averageMarks}%
${input.feedback ? `\nStaff feedback: ${input.feedback}` : ''}

Bright Future School`;
}

export function announcementContent(): string {
  return `Dear Parents,

Please note that the school will remain closed on 18 Dec for a staff development day.

Bright Future School`;
}

export function reminderContent(): string {
  return `Dear Parents,

Reminder: the Science Unit Test will be held this Friday. Please help your child revise Chapters 4 and 5.

Thank you,
Bright Future School`;
}

export const MESSAGE_TYPE_MANUAL: MessageType[] = [
  'Homework',
  'Announcement',
  'Reminder',
  'Test Marks',
  'Report',
];

export function templateFor(input: {
  type: MessageType;
  student?: Student;
  subject?: string;
  assessment?: string;
  score?: number;
  total?: number;
  dueDate?: string;
}): string {
  switch (input.type) {
    case 'Homework':
      return input.student
        ? homeworkMessageContent({
            student: input.student,
            subject: input.subject ?? 'Mathematics',
            title: 'Algebra Practice – Set 2',
            dueDate: input.dueDate ?? new Date().toISOString().slice(0, 10),
          })
        : homeworkBulkContent({
            subject: input.subject ?? 'Mathematics',
            title: 'Algebra Practice – Set 2',
            dueDate: input.dueDate ?? new Date().toISOString().slice(0, 10),
          });
    case 'Reminder':
      return reminderContent();
    case 'Test Marks':
      return input.student
        ? marksMessageContent({
            student: input.student,
            subject: input.subject ?? 'Mathematics',
            assessment: input.assessment ?? 'Unit Test 2',
            score: input.score ?? 24,
            total: input.total ?? 30,
          })
        : '';
    case 'Announcement':
      return announcementContent();
    case 'Report':
      return input.student
        ? reportMessageContent({
            student: input.student,
            rangeLabel: 'This Week',
            attendancePercent: 97,
            attendancePresent: 29,
            attendanceTotal: 30,
            homeworkPercent: 90,
            homeworkCompleted: 9,
            homeworkTotal: 10,
            averageMarks: 85,
          })
        : '';
    default:
      return '';
  }
}

