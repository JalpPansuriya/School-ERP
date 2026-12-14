import { useEffect, useState } from 'react';
import { IdCard, KeyRound, Phone, UserPlus } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Field';
import { Select } from '@/components/ui/Field';
import { useErpStore } from '@/store/useErpStore';
import type { StudentInput } from '@/store/useErpStore';
import type { Student } from '@/types';
import { CLASSES } from '@/data/constants';
import { toast } from '@/lib/toast';

interface StudentFormProps {
  open: boolean;
  student: Student | null;
  onClose: () => void;
}

function nextStudentId(students: Student[]): string {
  let max = 0;
  students.forEach((student) => {
    const match = /^BF07(\d+)$/i.exec(student.studentId);
    if (match) max = Math.max(max, Number(match[1]));
  });
  return `BF07${String(max + 1).padStart(2, '0')}`;
}

const emptyForm = (studentId: string): StudentInput => ({
  name: '',
  studentId,
  classId: 'grade-7',
  section: 'A',
  parentName: '',
  whatsapp: '',
  consent: true,
  numberVerified: true,
});

export function StudentForm({ open, student, onClose }: StudentFormProps) {
  const students = useErpStore((state) => state.students);
  const addStudent = useErpStore((state) => state.addStudent);
  const updateStudent = useErpStore((state) => state.updateStudent);
  const [form, setForm] = useState<StudentInput>(emptyForm('BF0701'));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setGeneralError(null);
    if (student) {
      setForm({
        name: student.name,
        studentId: student.studentId,
        classId: student.classId,
        section: student.section,
        parentName: student.parentName,
        whatsapp: student.whatsapp,
        consent: student.consent,
        numberVerified: student.numberVerified,
      });
    } else {
      setForm(emptyForm(nextStudentId(students)));
    }
  }, [open, student, students]);

  const set = <K extends keyof StudentInput>(key: K, value: StudentInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
    setGeneralError(null);
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Enter the student name.';
    if (!/^[A-Za-z0-9-]{3,16}$/.test(form.studentId.trim())) {
      next.studentId = 'Use 3–16 letters or numbers, e.g. BF0701.';
    }
    if (form.parentName.trim().length < 2) next.parentName = 'Enter the parent name.';
    const digits = form.whatsapp.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      next.whatsapp = 'Enter a valid WhatsApp number with country code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = () => {
    if (!validate()) return;
    const result = student ? updateStudent(student.id, form) : addStudent(form);
    if (!result.ok) {
      if (result.error?.toLowerCase().includes('student id')) {
        setErrors((current) => ({ ...current, studentId: result.error ?? '' }));
      } else {
        setGeneralError(result.error ?? 'Unable to save student.');
      }
      return;
    }
    toast(
      student ? 'Student updated' : 'Student added',
      'success',
      `${form.name.trim()} · ${form.studentId.trim().toUpperCase()}`,
    );
    onClose();
  };

  const classOptions = CLASSES.map((item) => ({ value: item.id, label: item.name }));
  const sectionOptions = [{ value: 'A', label: 'A' }];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={student ? 'Edit Student' : 'Add Student'}
      description={student ? 'Update student and parent details' : 'Enter student and parent details'}
      icon={<UserPlus className="h-5 w-5" />}
      width="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} leftIcon={<IdCard className="h-4 w-4" />}>
            {student ? 'Save changes' : 'Save Student'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {generalError ? (
          <p className="rounded-xl border border-danger-500/20 bg-danger-50 px-3.5 py-2.5 text-sm text-danger-600">
            {generalError}
          </p>
        ) : null}

        <Field label="Student Name" required error={errors.name}>
          <Input
            value={form.name}
            onChange={(event) => set('name', event.target.value)}
            placeholder="Enter student name"
          />
        </Field>

        <Field label="Student ID" required error={errors.studentId} hint="Must be unique across the school.">
          <Input
            value={form.studentId}
            onChange={(event) => set('studentId', event.target.value.toUpperCase())}
            placeholder="e.g. BF0701"
            invalid={Boolean(errors.studentId)}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Class" required>
            <Select
              value={form.classId}
              onChange={(event) => set('classId', event.target.value)}
              options={classOptions}
            />
          </Field>
          <Field label="Section" required>
            <Select
              value={form.section}
              onChange={(event) => set('section', event.target.value)}
              options={sectionOptions}
            />
          </Field>
        </div>

        <Field label="Parent Name" required error={errors.parentName}>
          <Input
            value={form.parentName}
            onChange={(event) => set('parentName', event.target.value)}
            placeholder="Enter parent name"
          />
        </Field>

        <Field
          label="WhatsApp Number"
          required
          error={errors.whatsapp}
          hint="Include the country code, e.g. +91 98765 43210."
          className="mb-1"
        >
          <Input
            value={form.whatsapp}
            onChange={(event) => set('whatsapp', event.target.value)}
            placeholder="+91 98765 43210"
            icon={<Phone className="h-4 w-4" />}
            invalid={Boolean(errors.whatsapp)}
            inputMode="tel"
          />
        </Field>

        <div className="space-y-2.5 pt-1">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-200 bg-white px-3.5 py-3 transition hover:border-primary-200">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(event) => set('consent', event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary-600"
            />
            <span>
              <span className="block text-sm font-semibold text-ink-800">Parent Consent</span>
              <span className="block text-xs text-ink-500">
                I have the parent&apos;s consent to receive school updates on WhatsApp.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-200 bg-white px-3.5 py-3 transition hover:border-primary-200">
            <input
              type="checkbox"
              checked={form.numberVerified}
              onChange={(event) => set('numberVerified', event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary-600"
            />
            <span>
              <span className="block text-sm font-semibold text-ink-800">Number Verified</span>
              <span className="block text-xs text-ink-500">
                I have verified that this WhatsApp number is correct and active.
              </span>
            </span>
          </label>
        </div>

        <p className="flex items-center gap-1.5 rounded-xl bg-primary-50/70 px-3 py-2 text-xs text-primary-700">
          <KeyRound className="h-3.5 w-3.5" />
          Verification shows as Verified only when consent and number verification are both checked.
        </p>
      </div>
    </Drawer>
  );
}
