import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  AppNotification,
  AttendanceStatus,
  DemoData,
  Homework,
  Mark,
  Message,
  MessageType,
  Remark,
  Role,
  Student,
  User,
} from '@/types';
import { createSeed } from '@/data/seed';
import {
  DEMO_CLASS_ID,
  DEMO_SECTION,
  SEED_VERSION,
  STORAGE_KEY,
} from '@/data/constants';
import { absentAlertContent } from '@/lib/templates';
import { toISODate } from '@/lib/dates';

export interface LoginResult {
  ok: boolean;
  error?: string;
  user?: User;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface StudentInput {
  name: string;
  studentId: string;
  classId: string;
  section: string;
  parentName: string;
  whatsapp: string;
  consent: boolean;
  numberVerified: boolean;
}

export interface HomeworkInput {
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  attachmentName?: string;
}

export interface MarkInput {
  studentId: string;
  subject: string;
  assessment: string;
  score: number;
  total: number;
  date: string;
}

export interface SendMessageInput {
  studentIds: string[];
  type: MessageType;
  content: string;
  attachmentName?: string;
}

interface ErpState extends DemoData {
  currentUserId: string | null;
  seededAt: string;
  login: (identifier: string, password: string, role: Role) => LoginResult;
  logout: () => void;
  resetDemo: () => void;
  markNotificationsRead: () => void;
  dismissNotification: (id: string) => void;

  addStudent: (input: StudentInput) => { ok: boolean; error?: string; student?: Student };
  updateStudent: (id: string, input: StudentInput) => { ok: boolean; error?: string };
  deleteStudent: (id: string) => void;

  submitAttendance: (input: {
    date: string;
    statuses: Record<string, AttendanceStatus>;
    notify: boolean;
  }) => { ok: boolean; alerted: number };

  addHomework: (input: HomeworkInput) => void;
  deleteHomework: (id: string) => void;
  setHomeworkStatus: (id: string, status: Homework['status']) => void;

  addMark: (input: MarkInput) => { ok: boolean; error?: string };
  deleteMark: (id: string) => void;

  addRemark: (studentId: string, text: string) => void;
  deleteRemark: (id: string) => void;

  sendMessages: (input: SendMessageInput) => { ok: boolean; count: number; error?: string };
  retryMessage: (id: string) => void;
  toggleStaffActive: (id: string) => { ok: boolean; error?: string };
}

const initialSeed = createSeed();

function currentUserOf(state: { users: User[]; currentUserId: string | null }): User | null {
  return state.users.find((user) => user.id === state.currentUserId) ?? null;
}

export const useErpStore = create<ErpState>()(
  persist(
    (set, get) => ({
      ...initialSeed,
      currentUserId: null,
      seededAt: new Date().toISOString(),

      login: (identifier, password, role) => {
        const id = normalize(identifier);
        const idDigits = digitsOnly(identifier);
        const user = get().users.find(
          (candidate) =>
            (normalize(candidate.email) === id || digitsOnly(candidate.phone) === idDigits) &&
            candidate.password === password,
        );

        if (!user) {
          return { ok: false, error: 'Incorrect email/phone or password.' };
        }
        if (!user.active) {
          return { ok: false, error: 'This account is deactivated. Please contact the admin.' };
        }
        if (user.role !== role) {
          return {
            ok: false,
            error: `This account is registered as ${user.role === 'admin' ? 'Admin' : 'Staff'}. Switch the role tab and try again.`,
          };
        }

        set({ currentUserId: user.id });
        return { ok: true, user };
      },

      logout: () => set({ currentUserId: null }),

      resetDemo: () => {
        const fresh = createSeed();
        const currentUserId = get().currentUserId;
        set({
          ...fresh,
          currentUserId: fresh.users.some((user) => user.id === currentUserId)
            ? currentUserId
            : null,
          seededAt: new Date().toISOString(),
        });
      },

      markNotificationsRead: () =>
        set({ notifications: get().notifications.map((item) => ({ ...item, read: true })) }),

      dismissNotification: (id) =>
        set({ notifications: get().notifications.filter((item) => item.id !== id) }),

      addStudent: (input) => {
        const studentId = input.studentId.trim().toUpperCase();
        const exists = get().students.some(
          (student) => student.studentId.toUpperCase() === studentId,
        );
        if (exists) {
          return { ok: false, error: `Student ID ${studentId} is already in use.` };
        }
        const student: Student = {
          id: uid('s'),
          studentId,
          name: input.name.trim(),
          classId: input.classId,
          section: input.section,
          parentName: input.parentName.trim(),
          whatsapp: input.whatsapp.trim(),
          consent: input.consent,
          numberVerified: input.numberVerified,
          createdAt: toISODate(new Date()),
        };
        set({ students: [...get().students, student] });
        return { ok: true, student };
      },

      updateStudent: (id, input) => {
        const studentId = input.studentId.trim().toUpperCase();
        const exists = get().students.some(
          (student) => student.id !== id && student.studentId.toUpperCase() === studentId,
        );
        if (exists) {
          return { ok: false, error: `Student ID ${studentId} is already in use.` };
        }
        set({
          students: get().students.map((student) =>
            student.id === id
              ? {
                  ...student,
                  studentId,
                  name: input.name.trim(),
                  classId: input.classId,
                  section: input.section,
                  parentName: input.parentName.trim(),
                  whatsapp: input.whatsapp.trim(),
                  consent: input.consent,
                  numberVerified: input.numberVerified,
                }
              : student,
          ),
        });
        return { ok: true };
      },

      deleteStudent: (id) =>
        set({
          students: get().students.filter((student) => student.id !== id),
          attendance: get().attendance.filter((record) => record.studentId !== id),
          marks: get().marks.filter((mark) => mark.studentId !== id),
          remarks: get().remarks.filter((remark) => remark.studentId !== id),
          messages: get().messages.filter((message) => message.studentId !== id),
        }),

      submitAttendance: ({ date, statuses, notify }) => {
        const state = get();
        const user = currentUserOf(state);
        const students = state.students.filter(
          (student) => student.classId === DEMO_CLASS_ID && student.section === DEMO_SECTION,
        );
        const submittedAt = new Date().toISOString();
        const markedBy = user?.name ?? 'Staff';
        const classStudentIds = new Set(students.map((student) => student.id));

        const otherRecords = state.attendance.filter(
          (record) => record.date !== date || !classStudentIds.has(record.studentId),
        );
        const nextRecords = students.map((student) => ({
          id: `att-${date}-${student.id}`,
          date,
          studentId: student.id,
          status: statuses[student.id] ?? ('present' as AttendanceStatus),
          markedBy,
          submittedAt,
        }));

        const absentees = students.filter((student) => (statuses[student.id] ?? 'present') === 'absent');
        const newMessages: Message[] = [];
        const newNotifications: AppNotification[] = [];

        if (notify && absentees.length > 0) {
          const alreadyAlerted = new Set(
            state.messages
              .filter(
                (message) =>
                  message.type === 'Absent Alert' &&
                  toISODate(new Date(message.createdAt)) === date,
              )
              .map((message) => message.studentId),
          );
          const batchId = `batch-absent-${date}`;
          absentees
            .filter((student) => !alreadyAlerted.has(student.id))
            .forEach((student) => {
              const message: Message = {
                id: uid('msg'),
                studentId: student.id,
                type: 'Absent Alert',
                content: absentAlertContent(student, date),
                senderId: user?.id ?? 'u-admin',
                senderName: markedBy,
                createdAt: submittedAt,
                status: 'delivered',
                attempts: 1,
                batchId,
              };
              newMessages.push(message);
              newNotifications.push({
                id: uid('notif'),
                kind: 'absent' as const,
                title: 'Absent alert sent',
                detail: `${student.name} was marked absent. ${student.parentName} was notified.`,
                createdAt: submittedAt,
                read: false,
              });
            });
        }

        set({
          attendance: [...otherRecords, ...nextRecords],
          messages: [...state.messages, ...newMessages],
          notifications: [...newNotifications, ...state.notifications],
        });

        return { ok: true, alerted: newMessages.length };
      },

      addHomework: (input) => {
        const user = currentUserOf(get());
        const homework: Homework = {
          id: uid('hw'),
          classId: DEMO_CLASS_ID,
          section: DEMO_SECTION,
          subject: input.subject,
          title: input.title.trim(),
          description: input.description.trim(),
          dueDate: input.dueDate,
          status: 'active',
          createdBy: user?.name ?? 'Staff',
          createdAt: toISODate(new Date()),
          attachmentName: input.attachmentName,
          completedStudentIds: [],
        };
        set({ homework: [homework, ...get().homework] });
      },

      deleteHomework: (id) =>
        set({ homework: get().homework.filter((item) => item.id !== id) }),

      setHomeworkStatus: (id, status) =>
        set({
          homework: get().homework.map((item) => (item.id === id ? { ...item, status } : item)),
        }),

      addMark: (input) => {
        if (input.total <= 0) return { ok: false, error: 'Total marks must be greater than zero.' };
        if (input.score < 0 || input.score > input.total) {
          return { ok: false, error: 'Score must be between 0 and total marks.' };
        }
        const user = currentUserOf(get());
        const mark: Mark = {
          id: uid('mark'),
          studentId: input.studentId,
          subject: input.subject,
          assessment: input.assessment.trim(),
          score: input.score,
          total: input.total,
          date: input.date,
          createdBy: user?.name ?? 'Staff',
        };
        set({ marks: [mark, ...get().marks] });
        return { ok: true };
      },

      deleteMark: (id) => set({ marks: get().marks.filter((mark) => mark.id !== id) }),

      addRemark: (studentId, text) => {
        const user = currentUserOf(get());
        const remark: Remark = {
          id: uid('remark'),
          studentId,
          text: text.trim(),
          createdBy: user?.name ?? 'Staff',
          createdAt: new Date().toISOString(),
        };
        set({ remarks: [remark, ...get().remarks] });
      },

      deleteRemark: (id) =>
        set({ remarks: get().remarks.filter((remark) => remark.id !== id) }),

      sendMessages: ({ studentIds, type, content, attachmentName }) => {
        if (studentIds.length === 0) {
          return { ok: false, count: 0, error: 'Select at least one recipient.' };
        }
        if (!content.trim()) {
          return { ok: false, count: 0, error: 'Write a message before sending.' };
        }
        const user = currentUserOf(get());
        const now = new Date().toISOString();
        const batchId = studentIds.length > 1 ? uid('batch-send') : undefined;
        const messages: Message[] = studentIds.map((studentId) => ({
          id: uid('msg'),
          studentId,
          type,
          content: content.trim(),
          senderId: user?.id ?? 'u-admin',
          senderName: user?.name ?? 'Meera Patel',
          createdAt: now,
          status: 'delivered',
          attempts: 1,
          batchId,
          attachmentName,
        }));
        set({ messages: [...get().messages, ...messages] });
        return { ok: true, count: messages.length };
      },

      retryMessage: (id) =>
        set({
          messages: get().messages.map((message) =>
            message.id === id
              ? { ...message, status: 'delivered', attempts: message.attempts + 1 }
              : message,
          ),
        }),

      toggleStaffActive: (id) => {
        const target = get().users.find((user) => user.id === id);
        if (!target || target.role !== 'staff') {
          return { ok: false, error: 'Only staff accounts can be changed.' };
        }
        if (target.id === get().currentUserId) {
          return { ok: false, error: 'You cannot deactivate your own session.' };
        }
        set({
          users: get().users.map((user) =>
            user.id === id ? { ...user, active: !user.active } : user,
          ),
        });
        return { ok: true };
      },
    }),
    {
      name: STORAGE_KEY,
      version: SEED_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        users: state.users,
        students: state.students,
        attendance: state.attendance,
        homework: state.homework,
        marks: state.marks,
        remarks: state.remarks,
        messages: state.messages,
        notifications: state.notifications,
        currentUserId: state.currentUserId,
        seededAt: state.seededAt,
      }),
      migrate: (persisted) => persisted as Partial<ErpState>,
    },
  ),
);

export function useCurrentUser(): User | null {
  return useErpStore((state) => state.users.find((user) => user.id === state.currentUserId) ?? null);
}
