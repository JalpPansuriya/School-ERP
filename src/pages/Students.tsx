import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock3,
  Eye,
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  Send,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Select } from '@/components/ui/Field';
import { SearchInput } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { StudentForm } from '@/components/domain/StudentForm';
import { StudentDetail } from '@/components/domain/StudentDetail';
import { useCurrentUser, useErpStore } from '@/store/useErpStore';
import { demoClassLabel, verificationStatus } from '@/store/selectors';
import { CLASSES } from '@/data/constants';
import type { Student } from '@/types';
import { toast } from '@/lib/toast';

const PAGE_SIZE = 10;

function VerificationBadge({ student }: { student: Student }) {
  const status = verificationStatus(student);
  return status === 'Verified' ? (
    <Badge tone="success">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Verified
    </Badge>
  ) : (
    <Badge tone="warning">
      <Clock3 className="h-3.5 w-3.5" />
      Pending
    </Badge>
  );
}

export default function Students() {
  const user = useCurrentUser();
  const isAdmin = user?.role === 'admin';
  const students = useErpStore((state) => state.students);
  const deleteStudent = useErpStore((state) => state.deleteStudent);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('grade-7');
  const [sectionFilter, setSectionFilter] = useState('A');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const queryStudent = searchParams.get('student');
    if (queryStudent && students.some((student) => student.id === queryStudent)) {
      setDetailId(queryStudent);
    }
  }, [searchParams, students]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return students
      .filter((student) => student.classId === classFilter && student.section === sectionFilter)
      .filter(
        (student) =>
          term.length === 0 ||
          student.name.toLowerCase().includes(term) ||
          student.studentId.toLowerCase().includes(term) ||
          student.parentName.toLowerCase().includes(term) ||
          student.whatsapp.replace(/\s/g, '').includes(term.replace(/\s/g, '')),
      );
  }, [students, classFilter, sectionFilter, search]);

  useEffect(() => {
    setPage(1);
  }, [search, classFilter, sectionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const editingStudent = students.find((student) => student.id === editingId) ?? null;
  const detailStudent = students.find((student) => student.id === detailId) ?? null;
  const menuStudent = students.find((student) => student.id === menuId) ?? null;
  const deleteStudentRecord = students.find((student) => student.id === deleteId) ?? null;

  const openAdd = () => {
    setEditingId(null);
    setFormOpen(true);
  };
  const openEdit = (student: Student) => {
    setDetailId(null);
    setMenuId(null);
    setEditingId(student.id);
    setFormOpen(true);
  };
  const openSend = (student: Student) => {
    setMenuId(null);
    setDetailId(null);
    navigate(`/messages/send?student=${student.id}`);
  };

  const classOptions = CLASSES.map((item) => ({ value: item.id, label: item.name }));

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Students"
        subtitle="Manage student details, parent contact and verification"
        actions={
          isAdmin ? (
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAdd}>
              Add Student
            </Button>
          ) : (
            <Badge tone="primary" className="px-3 py-2">
              <Users className="h-3.5 w-3.5" />
              Class list · read-only
            </Badge>
          )
        }
      />

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or student ID…"
          aria-label="Search students"
        />
        <Select
          value={classFilter}
          onChange={(event) => setClassFilter(event.target.value)}
          options={classOptions}
          aria-label="Filter by class"
          className="sm:w-36"
        />
        <Select
          value={sectionFilter}
          onChange={(event) => setSectionFilter(event.target.value)}
          options={[
            { value: 'A', label: 'Section A' },
          ]}
          aria-label="Filter by section"
          className="sm:w-36"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Users className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-ink-900">
              Students ({demoClassLabel()})
            </h2>
            <Badge tone="primary">Total: {filtered.length}</Badge>
          </div>
          <p className="text-xs text-ink-400">
            {isAdmin ? 'Row menu manages contact details' : 'Contact the admin to edit details'}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<UserRound className="h-6 w-6" />}
            title="No students found"
            description="Try a different name or student ID."
            action={
              search ? (
                <Button variant="outline" onClick={() => setSearch('')}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="hidden xl:block">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="table-head">
                    <th className="w-12 px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Student ID</th>
                    <th className="px-4 py-3 font-semibold">Class</th>
                    <th className="px-4 py-3 font-semibold">Section</th>
                    <th className="px-4 py-3 font-semibold">Parent Name</th>
                    <th className="px-4 py-3 font-semibold">WhatsApp Number</th>
                    <th className="px-4 py-3 font-semibold">Verification</th>
                    <th className="w-14 px-4 py-3 text-right font-semibold"> </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {rows.map((student, index) => (
                    <tr key={student.id} className="transition hover:bg-ink-50/60">
                      <td className="px-4 py-3 text-ink-500">
                        {(safePage - 1) * PAGE_SIZE + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setDetailId(student.id)}
                          className="flex items-center gap-3 text-left"
                        >
                          <Avatar name={student.name} size="sm" />
                          <span className="font-semibold text-ink-900 hover:text-primary-700">
                            {student.name}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink-600">{student.studentId}</td>
                      <td className="px-4 py-3 text-ink-600">Grade 7</td>
                      <td className="px-4 py-3 text-ink-600">{student.section}</td>
                      <td className="px-4 py-3 text-ink-600">{student.parentName}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-ink-600">
                          <Phone className="h-3.5 w-3.5 text-success-500" />
                          {student.whatsapp}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <VerificationBadge student={student} />
                      </td>
                      <td className="px-2 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setMenuId(student.id)}
                          className="icon-btn h-9 w-9"
                          aria-label={`Actions for ${student.name}`}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink-100 xl:hidden">
              {rows.map((student) => (
                <div key={student.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar name={student.name} />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setDetailId(student.id)}
                        className="block max-w-full truncate text-left text-sm font-bold text-ink-900 hover:text-primary-700"
                      >
                        {student.name}
                      </button>
                      <p className="text-xs text-ink-500">
                        {student.studentId} · Grade 7 – {student.section}
                      </p>
                      <div className="mt-1.5">
                        <VerificationBadge student={student} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMenuId(student.id)}
                      className="icon-btn h-9 w-9 shrink-0"
                      aria-label={`Actions for ${student.name}`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-ink-50/70 px-3 py-2.5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                        Parent
                      </p>
                      <p className="truncate text-xs font-semibold text-ink-700">
                        {student.parentName}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                        WhatsApp
                      </p>
                      <p className="truncate text-xs font-semibold text-ink-700">{student.whatsapp}</p>
                    </div>
                  </div>
                </div>
              ))}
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

      <StudentForm open={formOpen} student={editingStudent} onClose={() => setFormOpen(false)} />

      <StudentDetail
        student={detailStudent}
        open={Boolean(detailStudent)}
        isAdmin={isAdmin}
        onClose={() => setDetailId(null)}
        onEdit={openEdit}
        onSend={openSend}
      />

      <Modal
        open={Boolean(menuStudent)}
        onClose={() => setMenuId(null)}
        title={menuStudent?.name}
        description={menuStudent ? `${menuStudent.studentId} · ${demoClassLabel()}` : undefined}
        icon={<UserRound className="h-5 w-5" />}
        size="sm"
      >
        <div className="space-y-1 pb-1">
          <button
            type="button"
            onClick={() => menuStudent && (setMenuId(null), setDetailId(menuStudent.id))}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
          >
            <Eye className="h-4 w-4 text-ink-400" />
            View details
          </button>
          <button
            type="button"
            onClick={() => menuStudent && openSend(menuStudent)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
          >
            <Send className="h-4 w-4 text-ink-400" />
            Send message
          </button>
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => menuStudent && openEdit(menuStudent)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
              >
                <Pencil className="h-4 w-4 text-ink-400" />
                Edit student
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!menuStudent) return;
                  setDeleteId(menuStudent.id);
                  setMenuId(null);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-danger-600 transition hover:bg-danger-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete student
              </button>
            </>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteStudentRecord)}
        onClose={() => setDeleteId(null)}
        title="Delete student?"
        description="This removes the student and their activity from this demo."
        icon={<Trash2 className="h-5 w-5" />}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!deleteStudentRecord) return;
                deleteStudent(deleteStudentRecord.id);
                setDeleteId(null);
                toast('Student deleted', 'success', `${deleteStudentRecord.name} was removed.`);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-600">
          <span className="font-semibold text-ink-900">{deleteStudentRecord?.name}</span> (
          {deleteStudentRecord?.studentId}) will be removed along with attendance, marks, remarks
          and messages.
        </p>
      </Modal>
    </div>
  );
}
