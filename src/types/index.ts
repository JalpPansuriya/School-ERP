export type Role = 'admin' | 'staff';

export type AttendanceStatus = 'present' | 'absent';

export type MessageStatus = 'sent' | 'delivered' | 'failed';

export type MessageType =
  | 'Homework'
  | 'Announcement'
  | 'Reminder'
  | 'Absent Alert'
  | 'Test Marks'
  | 'Report';

export type HomeworkStatus = 'active' | 'completed';

export type VerificationStatus = 'Verified' | 'Pending';

export interface SchoolClass {
  id: string;
  name: string;
  sections: string[];
}

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone: string;
  password: string;
  avatarColor: string;
  assignedClass?: { classId: string; section: string };
  active: boolean;
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  classId: string;
  section: string;
  parentName: string;
  whatsapp: string;
  consent: boolean;
  numberVerified: boolean;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  status: AttendanceStatus;
  markedBy: string;
  submittedAt: string;
}

export interface Homework {
  id: string;
  classId: string;
  section: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  attachmentName?: string;
  status: HomeworkStatus;
  createdBy: string;
  createdAt: string;
  completedStudentIds: string[];
}

export interface Mark {
  id: string;
  studentId: string;
  subject: string;
  assessment: string;
  score: number;
  total: number;
  date: string;
  createdBy: string;
}

export interface Remark {
  id: string;
  studentId: string;
  text: string;
  createdBy: string;
  createdAt: string;
}

export interface Message {
  id: string;
  studentId: string;
  type: MessageType;
  content: string;
  senderId: string;
  senderName: string;
  createdAt: string;
  status: MessageStatus;
  attempts: number;
  batchId?: string;
  attachmentName?: string;
}

export interface AppNotification {
  id: string;
  kind: 'failed' | 'absent' | 'info';
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
}

export interface DemoData {
  users: User[];
  students: Student[];
  attendance: AttendanceRecord[];
  homework: Homework[];
  marks: Mark[];
  remarks: Remark[];
  messages: Message[];
  notifications: AppNotification[];
}

export interface Period {
  from: string;
  to: string;
  label: string;
  mode: 'weekly' | 'monthly';
}
