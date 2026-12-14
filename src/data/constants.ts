import type { MessageType, SchoolClass } from '@/types';

export const SCHOOL = {
  name: 'Bright Future School',
  tagline: 'Student Monitoring System',
  systemName: 'Student Monitoring & Parent Communication System',
};

export const DEMO_CLASS_ID = 'grade-7';
export const DEMO_SECTION = 'A';

export const CLASSES: SchoolClass[] = [
  { id: 'grade-7', name: 'Grade 7', sections: ['A'] },
];

export const SUBJECTS = [
  'Mathematics',
  'Science',
  'English',
  'Social Science',
  'Hindi',
] as const;

export const MESSAGE_TYPES: MessageType[] = [
  'Homework',
  'Announcement',
  'Reminder',
  'Absent Alert',
  'Test Marks',
  'Report',
];

/** Types that are allowed for bulk sends. Private academic data is single-only. */
export const BULK_MESSAGE_TYPES: MessageType[] = [
  'Homework',
  'Announcement',
  'Reminder',
];

export const PRIVATE_MESSAGE_TYPES: MessageType[] = [
  'Test Marks',
  'Report',
  'Absent Alert',
];

export const MAX_MESSAGE_LENGTH = 500;

export const DEMO_CREDENTIALS = [
  {
    role: 'admin' as const,
    label: 'Admin',
    name: 'Meera Patel',
    email: 'admin@brightfuture.demo',
    phone: '+91 90000 10001',
    password: 'admin123',
  },
  {
    role: 'staff' as const,
    label: 'Staff',
    name: 'Mr. Sharma',
    email: 'sharma@brightfuture.demo',
    phone: '+91 90000 10002',
    password: 'staff123',
  },
];

export const STORAGE_KEY = 'bfs-demo-v1';
export const SEED_VERSION = 1;

export const DEFAULT_WHATSAPP_COUNTRY_CODE = '+91';

export const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: '#7C3AED',
  Science: '#12B76A',
  English: '#F79009',
  'Social Science': '#0BA5EC',
  Hindi: '#F04438',
};
