import { addDays, setHours, setMinutes } from 'date-fns';
import type {
  AppNotification,
  AttendanceRecord,
  DemoData,
  Homework,
  Mark,
  Message,
  MessageStatus,
  Remark,
  Student,
  User,
} from '@/types';
import { CLASSES, DEMO_SECTION, SCHOOL, SUBJECTS } from './constants';
import { clampToNow, formatDate, isWeekend, latestSchoolDay, toISODate } from '@/lib/dates';

/** Deterministic PRNG so the seeded demo is stable across resets. */
function mulberry32(seed: number) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SeedPerson {
  name: string;
  parent: string;
  numeric: number;
  verified: boolean;
}

const PEOPLE: SeedPerson[] = [
  { name: 'Aarav Sharma', parent: 'Vikram Sharma', numeric: 43210, verified: true },
  { name: 'Diya Shah', parent: 'Kunal Shah', numeric: 43211, verified: true },
  { name: 'Rohan Mehta', parent: 'Nilesh Mehta', numeric: 43212, verified: true },
  { name: 'Isha Desai', parent: 'Jignesh Desai', numeric: 43213, verified: true },
  { name: 'Vivaan Patel', parent: 'Harshad Patel', numeric: 43214, verified: true },
  { name: 'Kavya Joshi', parent: 'Pooja Joshi', numeric: 43215, verified: true },
  { name: 'Ayaan Modi', parent: 'Sagar Modi', numeric: 43216, verified: false },
  { name: 'Saavi Trivedi', parent: 'Manish Trivedi', numeric: 43217, verified: true },
  { name: 'Neel Parmar', parent: 'Rakesh Parmar', numeric: 43218, verified: true },
  { name: 'Prisha Solanki', parent: 'Hetal Solanki', numeric: 43219, verified: true },
  { name: 'Ananya Iyer', parent: 'Suresh Iyer', numeric: 43220, verified: true },
  { name: 'Kabir Malhotra', parent: 'Rajesh Malhotra', numeric: 43221, verified: true },
  { name: 'Meera Nair', parent: 'Anil Nair', numeric: 43222, verified: true },
  { name: 'Arjun Rao', parent: 'Prasad Rao', numeric: 43223, verified: true },
  { name: 'Sana Sheikh', parent: 'Imran Sheikh', numeric: 43224, verified: true },
  { name: 'Dev Kapoor', parent: 'Nitin Kapoor', numeric: 43225, verified: false },
  { name: 'Riya Chatterjee', parent: 'Amit Chatterjee', numeric: 43226, verified: true },
  { name: 'Omkar Kulkarni', parent: 'Sanjay Kulkarni', numeric: 43227, verified: true },
  { name: 'Tanvi Bhatia', parent: 'Rohit Bhatia', numeric: 43228, verified: true },
  { name: 'Yash Thakur', parent: 'Manoj Thakur', numeric: 43229, verified: true },
  { name: 'Anika Reddy', parent: 'Srinivas Reddy', numeric: 43230, verified: true },
  { name: 'Dhruv Saxena', parent: 'Alok Saxena', numeric: 43231, verified: true },
  { name: 'Nisha Verma', parent: 'Deepak Verma', numeric: 43232, verified: true },
  { name: 'Reyansh Gupta', parent: 'Vikas Gupta', numeric: 43233, verified: true },
  { name: 'Pari Chawla', parent: 'Harish Chawla', numeric: 43234, verified: false },
  { name: 'Aditya Menon', parent: 'Ravi Menon', numeric: 43235, verified: true },
  { name: 'Sara Khan', parent: 'Faisal Khan', numeric: 43236, verified: true },
  { name: 'Vihaan Pillai', parent: 'Sunil Pillai', numeric: 43237, verified: true },
  { name: 'Mitali Bose', parent: 'Debashis Bose', numeric: 43238, verified: true },
  { name: 'Krish Agarwal', parent: 'Ashok Agarwal', numeric: 43239, verified: true },
];

const ADMIN_ID = 'u-admin';
const STAFF_ID = 'u-sharma';
const STAFF_GUPTA_ID = 'u-gupta';

function phone(numeric: number): string {
  return `+91 98765 ${numeric}`;
}

function classLabel(): string {
  const cls = CLASSES[0];
  return `${cls.name} - Section ${DEMO_SECTION}`;
}

export function createSeed(now: Date = new Date()): DemoData {
  const random = mulberry32(20261213);
  const demoToday = latestSchoolDay(now);
  const todayISO = toISODate(demoToday);

  const users: User[] = [
    {
      id: ADMIN_ID,
      name: 'Meera Patel',
      role: 'admin',
      email: 'admin@brightfuture.demo',
      phone: '+91 90000 10001',
      password: 'admin123',
      avatarColor: '#7C3AED',
      active: true,
    },
    {
      id: STAFF_ID,
      name: 'Mr. Sharma',
      role: 'staff',
      email: 'sharma@brightfuture.demo',
      phone: '+91 90000 10002',
      password: 'staff123',
      avatarColor: '#0BA5EC',
      assignedClass: { classId: 'grade-7', section: DEMO_SECTION },
      active: true,
    },
    {
      id: STAFF_GUPTA_ID,
      name: 'Mrs. Gupta',
      role: 'staff',
      email: 'gupta@brightfuture.demo',
      phone: '+91 90000 10003',
      password: 'staff123',
      avatarColor: '#12B76A',
      assignedClass: { classId: 'grade-7', section: DEMO_SECTION },
      active: true,
    },
  ];

  const students: Student[] = PEOPLE.map((person, index) => ({
    id: `s-${index + 1}`,
    studentId: `BF07${String(index + 1).padStart(2, '0')}`,
    name: person.name,
    classId: 'grade-7',
    section: DEMO_SECTION,
    parentName: person.parent,
    whatsapp: phone(person.numeric),
    consent: true,
    numberVerified: person.verified,
    createdAt: '2025-06-01',
  }));

  const staffName = 'Mr. Sharma';

  // ---- Attendance: the last 15 school days, ending on the demo "today" ----
  const schoolDays: Date[] = [];
  {
    let cursor = new Date(demoToday);
    while (schoolDays.length < 15) {
      if (!isWeekend(cursor)) schoolDays.unshift(new Date(cursor));
      cursor = addDays(cursor, -1);
    }
  }

  const todayAbsentIds = ['s-2', 's-3', 's-4'];
  const attendance: AttendanceRecord[] = [];

  schoolDays.forEach((day, dayIndex) => {
    const dateISO = toISODate(day);
    const isDemoToday = dateISO === todayISO;
    const absentIds = new Set<string>();

    if (isDemoToday) {
      todayAbsentIds.forEach((id) => absentIds.add(id));
    } else {
      const absentCount = 2 + Math.floor(random() * 3);
      while (absentIds.size < absentCount) {
        absentIds.add(`s-${1 + Math.floor(random() * students.length)}`);
      }
    }

    students.forEach((student) => {
      const submittedAt = clampToNow(
        setMinutes(setHours(day, 8), 35 + dayIndex),
        now,
      ).toISOString();
      attendance.push({
        id: `att-${dateISO}-${student.id}`,
        date: dateISO,
        studentId: student.id,
        status: absentIds.has(student.id) ? 'absent' : 'present',
        markedBy: staffName,
        submittedAt,
      });
    });
  });

  // ---- Marks: two unit tests per subject ----
  const marks: Mark[] = [];
  const assessments = [
    { key: 'ut1', name: 'Unit Test 1', date: toISODate(addDays(demoToday, -21)) },
    { key: 'ut2', name: 'Unit Test 2', date: todayISO },
  ];

  students.forEach((student, studentIndex) => {
    const base = 68 + Math.floor(random() * 24);
    assessments.forEach((assessment) => {
      SUBJECTS.forEach((subject, subjectIndex) => {
        const drift = Math.floor(random() * 15) - 7 + subjectIndex * 2;
        const score = Math.max(45, Math.min(98, base + drift));
        marks.push({
          id: `mark-${student.id}-${assessment.key}-${subjectIndex}`,
          studentId: student.id,
          subject,
          assessment: assessment.name,
          score,
          total: 100,
          date: assessment.date,
          createdBy: staffName,
        });
      });
    });
    void studentIndex;
  });

  // ---- Homework ----
  const allStudentIds = students.map((s) => s.id);
  const completedExcept = (skip: number) => {
    const skipped = new Set<string>();
    students.forEach((student) => {
      if (random() < skip) skipped.add(student.id);
    });
    return allStudentIds.filter((id) => !skipped.has(id));
  };

  const homework: Homework[] = [
    {
      id: 'hw-1',
      classId: 'grade-7',
      section: DEMO_SECTION,
      subject: 'Mathematics',
      title: 'Algebra Practice – Set 2',
      description: 'Complete exercises 1 to 12 from the algebra practice sheet. Show your working.',
      dueDate: toISODate(addDays(demoToday, 3)),
      status: 'active',
      createdBy: staffName,
      createdAt: toISODate(addDays(demoToday, -1)),
      completedStudentIds: completedExcept(0.35),
    },
    {
      id: 'hw-2',
      classId: 'grade-7',
      section: DEMO_SECTION,
      subject: 'Science',
      title: 'Chapter 5 – Short Questions',
      description: 'Answer the five short-answer questions at the end of Chapter 5.',
      dueDate: toISODate(addDays(demoToday, 2)),
      status: 'active',
      createdBy: staffName,
      createdAt: toISODate(addDays(demoToday, -2)),
      completedStudentIds: completedExcept(0.4),
    },
    {
      id: 'hw-3',
      classId: 'grade-7',
      section: DEMO_SECTION,
      subject: 'English',
      title: 'Grammar Worksheet',
      description: 'Complete the tenses and prepositions worksheet handed out in class.',
      dueDate: toISODate(addDays(demoToday, 1)),
      status: 'active',
      createdBy: staffName,
      createdAt: toISODate(addDays(demoToday, -3)),
      completedStudentIds: completedExcept(0.5),
    },
    {
      id: 'hw-4',
      classId: 'grade-7',
      section: DEMO_SECTION,
      subject: 'Social Science',
      title: 'Map Work – India',
      description: 'Mark the major rivers and states on the outline map of India.',
      dueDate: toISODate(addDays(demoToday, -1)),
      status: 'completed',
      createdBy: staffName,
      createdAt: toISODate(addDays(demoToday, -5)),
      completedStudentIds: completedExcept(0.12),
    },
    {
      id: 'hw-5',
      classId: 'grade-7',
      section: DEMO_SECTION,
      subject: 'Mathematics',
      title: 'Practice Problems – Perimeter & Area',
      description: 'Solve the ten practice problems on perimeter and area.',
      dueDate: toISODate(addDays(demoToday, -5)),
      status: 'completed',
      createdBy: staffName,
      createdAt: toISODate(addDays(demoToday, -8)),
      completedStudentIds: completedExcept(0.1),
    },
    {
      id: 'hw-6',
      classId: 'grade-7',
      section: DEMO_SECTION,
      subject: 'Hindi',
      title: 'Hindi Essay – My Village',
      description: 'Write a 200-word essay in Hindi describing your village or neighbourhood.',
      dueDate: toISODate(addDays(demoToday, -4)),
      status: 'completed',
      createdBy: staffName,
      createdAt: toISODate(addDays(demoToday, -9)),
      completedStudentIds: completedExcept(0.15),
    },
  ];

  // ---- Remarks ----
  const remarkTexts: Record<string, string> = {
    's-1':
      'Aarav is regular in class, actively participates in discussions and submits homework on time. His performance in Mathematics and Science has improved this week. Keep up the good work!',
    's-2':
      'Diya has been attentive in class but missed a few lessons this week. Encouraged to catch up on the pending Science notes.',
    's-3':
      'Rohan shows good understanding of concepts but needs to improve handwriting and submit work on time.',
    's-4':
      'Isha participates well in group activities. Revision of grammar basics will help improve English scores.',
    's-5':
      'Vivaan is enthusiastic but needs to focus more during independent practice. Homework completion has dipped this week.',
    's-6':
      'Kavya is a consistent performer and helps classmates during group work. Excellent progress in Hindi.',
    's-7':
      'Ayaan was absent for two lessons. Parent requested to verify the WhatsApp number so updates are received.',
    's-9':
      'Neel needs to improve attendance and complete pending assignments. A follow-up meeting with parents is advised.',
  };

  const remarks: Remark[] = students
    .filter((student) => remarkTexts[student.id])
    .map((student, index) => ({
      id: `remark-${index + 1}`,
      studentId: student.id,
      text: remarkTexts[student.id],
      createdBy: staffName,
      createdAt: clampToNow(
        setHours(addDays(demoToday, -(index + 1)), 16),
        now,
      ).toISOString(),
    }));

  // ---- Messages (exactly 42: 36 delivered, 4 sent, 2 failed) ----
  const messages: Message[] = [];
  let messageCounter = 0;

  const addMessage = (input: {
    student: Student;
    type: Message['type'];
    content: string;
    senderId: string;
    senderName: string;
    at: Date;
    status: MessageStatus;
    batchId?: string;
    attempts?: number;
  }) => {
    messageCounter += 1;
    messages.push({
      id: `msg-${String(messageCounter).padStart(3, '0')}`,
      studentId: input.student.id,
      type: input.type,
      content: input.content,
      senderId: input.senderId,
      senderName: input.senderName,
      createdAt: clampToNow(input.at, now).toISOString(),
      status: input.status,
      attempts: input.attempts ?? 1,
      batchId: input.batchId,
    });
  };

  const at = (dayOffset: number, hour: number, minute = 0) =>
    setMinutes(setHours(addDays(demoToday, dayOffset), hour), minute);

  const homeworkMessage = (student: Student) =>
    `Dear Parent,\n\nThe Mathematics homework (Algebra Practice – Set 2) has been assigned for ${classLabel()}. Please ensure ${student.name.split(' ')[0]} completes it and submits it by ${formatDate(addDays(demoToday, 3))}.\n\nThank you,\nBright Future School`;

  const reminderMessage = () =>
    `Dear Parents,\n\nReminder: the Science Unit Test will be held on ${formatDate(addDays(demoToday, 4))}. Please help your child revise Chapters 4 and 5.\n\nThank you,\nBright Future School`;

  const absentMessage = (student: Student) =>
    `Dear Parent,\n\n${student.name} (${classLabel()}) was absent today, ${formatDate(demoToday)}.\nPlease ensure regular attendance.\n\nBright Future School`;

  // Bulk: Algebra homework to 10 parents
  students.slice(0, 10).forEach((student) => {
    addMessage({
      student,
      type: 'Homework',
      content: homeworkMessage(student),
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      at: at(0, 10, 24),
      status: 'delivered',
      batchId: 'batch-hw-algebra',
    });
  });

  // Bulk: Science test reminder to 10 parents (4 sent, 6 delivered)
  students.slice(10, 20).forEach((student, index) => {
    addMessage({
      student,
      type: 'Reminder',
      content: reminderMessage(),
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      at: at(-1, 8, 15),
      status: index < 4 ? 'sent' : 'delivered',
      batchId: 'batch-reminder-science',
    });
  });

  // Absent alerts for today's absentees
  todayAbsentIds.forEach((studentId) => {
    const student = students.find((s) => s.id === studentId)!;
    addMessage({
      student,
      type: 'Absent Alert',
      content: absentMessage(student),
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      at: at(0, 9, 5),
      status: 'delivered',
      batchId: 'batch-absent-today',
    });
  });

  // Two failed messages (retryable)
  const vivaan = students.find((s) => s.id === 's-5')!;
  addMessage({
    student: vivaan,
    type: 'Homework',
    content: homeworkMessage(vivaan),
    senderId: STAFF_GUPTA_ID,
    senderName: 'Mrs. Gupta',
    at: at(-1, 15, 40),
    status: 'failed',
    attempts: 2,
  });

  const neel = students.find((s) => s.id === 's-9')!;
  addMessage({
    student: neel,
    type: 'Announcement',
    content:
      'Dear Parent,\n\nThe Parent-Teacher Meeting will be held on 20 Dec at 10:00 AM. Kindly confirm your availability.\n\nBright Future School',
    senderId: ADMIN_ID,
    senderName: 'Meera Patel',
    at: at(-2, 17, 30),
    status: 'failed',
    attempts: 1,
  });

  // Individual delivered messages
  const individual: Array<{
    studentId: string;
    type: Message['type'];
    senderId: string;
    senderName: string;
    day: number;
    hour: number;
    minute?: number;
    content: string;
  }> = [
    {
      studentId: 's-1',
      type: 'Test Marks',
      senderId: STAFF_ID,
      senderName: 'Mr. Sharma',
      day: -1,
      hour: 16,
      minute: 18,
      content:
        'Test Result – Unit Test 2\nStudent: Aarav Sharma\nClass: Grade 7 - Section A\nSubject: Mathematics\nMarks: 24 / 30 (80%)\n\nKeep up the good work!',
    },
    {
      studentId: 's-6',
      type: 'Test Marks',
      senderId: STAFF_ID,
      senderName: 'Mr. Sharma',
      day: -1,
      hour: 14,
      minute: 15,
      content:
        'Test Result – Unit Test 2\nStudent: Kavya Joshi\nClass: Grade 7 - Section A\nSubject: Science\nMarks: 27 / 30 (90%)\n\nExcellent work!',
    },
    {
      studentId: 's-4',
      type: 'Announcement',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -2,
      hour: 10,
      content:
        'Dear Parent,\n\nPlease note that the school will remain closed on 18 Dec for a staff development day.\n\nBright Future School',
    },
    {
      studentId: 's-10',
      type: 'Test Marks',
      senderId: STAFF_ID,
      senderName: 'Mr. Sharma',
      day: -2,
      hour: 15,
      minute: 10,
      content:
        'Test Result – Unit Test 2\nStudent: Prisha Solanki\nClass: Grade 7 - Section A\nSubject: English\nMarks: 26 / 30 (86%)\n\nGood progress!',
    },
    {
      studentId: 's-8',
      type: 'Homework',
      senderId: STAFF_GUPTA_ID,
      senderName: 'Mrs. Gupta',
      day: -3,
      hour: 8,
      minute: 50,
      content:
        'Dear Parent,\n\nThe Science homework (Chapter 5 – Short Questions) has been assigned. Please ensure it is submitted by the due date.\n\nBright Future School',
    },
    {
      studentId: 's-7',
      type: 'Absent Alert',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -3,
      hour: 9,
      minute: 20,
      content:
        'Dear Parent,\n\nAyaan Modi (Grade 7 - Section A) was absent on the last working day.\nPlease ensure regular attendance.\n\nBright Future School',
    },
    {
      studentId: 's-3',
      type: 'Report',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -4,
      hour: 11,
      content:
        'Weekly Report – Rohan Mehta\nAttendance: 93%\nHomework completion: 83%\nAverage marks: 78%\n\nStaff feedback: Rohan is improving steadily but needs to submit homework on time.\n\nBright Future School',
    },
    {
      studentId: 's-2',
      type: 'Homework',
      senderId: STAFF_GUPTA_ID,
      senderName: 'Mrs. Gupta',
      day: -4,
      hour: 12,
      minute: 30,
      content:
        'Dear Parent,\n\nThe English homework (Grammar Worksheet) has been assigned. Please ensure Diya completes it on time.\n\nBright Future School',
    },
    {
      studentId: 's-11',
      type: 'Report',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -5,
      hour: 10,
      content:
        'Weekly Report – Ananya Iyer\nAttendance: 97%\nHomework completion: 90%\nAverage marks: 88%\n\nStaff feedback: Ananya is consistent and attentive in class.\n\nBright Future School',
    },
    {
      studentId: 's-12',
      type: 'Announcement',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -5,
      hour: 9,
      content:
        'Dear Parent,\n\nThe annual sports day will be held next month. More details will follow shortly.\n\nBright Future School',
    },
    {
      studentId: 's-13',
      type: 'Test Marks',
      senderId: STAFF_ID,
      senderName: 'Mr. Sharma',
      day: -6,
      hour: 13,
      content:
        'Test Result – Unit Test 2\nStudent: Meera Nair\nClass: Grade 7 - Section A\nSubject: Mathematics\nMarks: 22 / 30 (73%)\n\nPlease review the incorrect answers together.',
    },
    {
      studentId: 's-14',
      type: 'Reminder',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -6,
      hour: 9,
      minute: 30,
      content:
        'Dear Parent,\n\nReminder: please submit the signed field-trip consent form by this Friday.\n\nBright Future School',
    },
    {
      studentId: 's-15',
      type: 'Homework',
      senderId: STAFF_GUPTA_ID,
      senderName: 'Mrs. Gupta',
      day: -7,
      hour: 8,
      minute: 45,
      content:
        'Dear Parent,\n\nSocial Science map work has been assigned. Please ensure Sana completes it by the due date.\n\nBright Future School',
    },
    {
      studentId: 's-16',
      type: 'Announcement',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -7,
      hour: 9,
      minute: 10,
      content:
        'Dear Parent,\n\nThe library will remain closed this week for stock-taking. Kindly return all borrowed books.\n\nBright Future School',
    },
    {
      studentId: 's-17',
      type: 'Test Marks',
      senderId: STAFF_ID,
      senderName: 'Mr. Sharma',
      day: -8,
      hour: 14,
      content:
        'Test Result – Unit Test 2\nStudent: Riya Chatterjee\nClass: Grade 7 - Section A\nSubject: Hindi\nMarks: 28 / 30 (93%)\n\nOutstanding work!',
    },
    {
      studentId: 's-18',
      type: 'Homework',
      senderId: STAFF_GUPTA_ID,
      senderName: 'Mrs. Gupta',
      day: -8,
      hour: 8,
      minute: 30,
      content:
        'Dear Parent,\n\nMathematics practice problems have been assigned. Please ensure Omkar completes them on time.\n\nBright Future School',
    },
    {
      studentId: 's-19',
      type: 'Absent Alert',
      senderId: ADMIN_ID,
      senderName: 'Meera Patel',
      day: -9,
      hour: 9,
      content:
        'Dear Parent,\n\nTanvi Bhatia (Grade 7 - Section A) was absent on the last working day.\nPlease ensure regular attendance.\n\nBright Future School',
    },
  ];

  individual.forEach((item) => {
    const student = students.find((s) => s.id === item.studentId)!;
    addMessage({
      student,
      type: item.type,
      content: item.content,
      senderId: item.senderId,
      senderName: item.senderName,
      at: at(item.day, item.hour, item.minute ?? 0),
      status: 'delivered',
    });
  });

  // ---- Notifications derived from the seeded records ----
  const notifications: AppNotification[] = [];
  messages
    .filter((message) => message.status === 'failed')
    .forEach((message) => {
      const student = students.find((s) => s.id === message.studentId)!;
      notifications.push({
        id: `notif-${message.id}`,
        kind: 'failed',
        title: 'Message failed',
        detail: `${message.type} to ${student.parentName} (${student.name}) could not be delivered.`,
        createdAt: message.createdAt,
        read: false,
      });
    });

  messages
    .filter((message) => message.type === 'Absent Alert' && message.createdAt.startsWith(todayISO))
    .forEach((message) => {
      const student = students.find((s) => s.id === message.studentId)!;
      notifications.push({
        id: `notif-${message.id}`,
        kind: 'absent',
        title: 'Absent alert sent',
        detail: `${student.name} was marked absent today. ${student.parentName} was notified.`,
        createdAt: message.createdAt,
        read: message.id !== 'msg-021',
      });
    });

  notifications.push({
    id: 'notif-welcome',
    kind: 'info',
    title: `Welcome to ${SCHOOL.name}`,
    detail: 'This is a demo workspace. All WhatsApp sending is simulated.',
    createdAt: clampToNow(at(0, 8, 0), now).toISOString(),
    read: true,
  });

  notifications.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return {
    users,
    students,
    attendance,
    homework,
    marks,
    remarks,
    messages,
    notifications,
  };
}
