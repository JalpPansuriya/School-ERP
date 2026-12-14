import { useState } from 'react';
import {
  Building2,
  Database,
  KeyRound,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { useCurrentUser, useErpStore } from '@/store/useErpStore';
import { demoClassLabel } from '@/store/selectors';
import { SCHOOL } from '@/data/constants';
import { cn } from '@/lib/cn';
import { comingSoon, toast } from '@/lib/toast';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="text-sm text-ink-500">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-semibold text-ink-900">{value}</dd>
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-success-500' : 'bg-ink-300',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
          checked ? 'left-[22px]' : 'left-0.5',
        )}
      />
    </button>
  );
}

export default function Settings() {
  const me = useCurrentUser();
  const users = useErpStore((state) => state.users);
  const students = useErpStore((state) => state.students);
  const messages = useErpStore((state) => state.messages);
  const toggleStaffActive = useErpStore((state) => state.toggleStaffActive);
  const resetDemo = useErpStore((state) => state.resetDemo);
  const [confirmReset, setConfirmReset] = useState(false);

  const staff = users.filter((user) => user.role === 'staff');
  const activeStaff = staff.filter((user) => user.active).length;

  const onToggle = (id: string, name: string, active: boolean) => {
    const result = toggleStaffActive(id);
    if (!result.ok) {
      toast(result.error ?? 'Could not update staff', 'error');
      return;
    }
    toast(
      active ? `${name} deactivated` : `${name} activated`,
      'success',
      active ? 'They can no longer log in.' : 'They can log in again.',
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage staff access and demo data" />

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary-600" />
              School
            </CardTitle>
            <Badge tone="info">Demo</Badge>
          </CardHeader>
          <CardBody>
            <dl className="divide-y divide-ink-100">
              <InfoRow label="School name" value={SCHOOL.name} />
              <InfoRow label="System" value={SCHOOL.systemName} />
              <InfoRow label="Class in demo" value={demoClassLabel()} />
              <InfoRow label="Students" value={String(students.length)} />
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => comingSoon('Editing school details')}>
                Edit school details
              </Button>
              <Button variant="outline" size="sm" onClick={() => comingSoon('Adding more classes')}>
                Add class
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary-600" />
              My profile
            </CardTitle>
            <Badge tone="primary">Admin</Badge>
          </CardHeader>
          <CardBody>
            {me ? (
              <>
                <div className="flex items-center gap-3">
                  <Avatar name={me.name} color={me.avatarColor} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-ink-900">{me.name}</p>
                    <p className="truncate text-sm text-ink-500">{me.email}</p>
                  </div>
                </div>
                <dl className="mt-3 divide-y divide-ink-100">
                  <InfoRow label="Phone" value={me.phone} />
                  <InfoRow label="Role" value="Admin (full access)" />
                </dl>
              </>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => comingSoon('Changing password')}>
                Change password
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary-600" />
              Staff access
            </CardTitle>
            <p className="mt-1 text-sm text-ink-500">
              {activeStaff} of {staff.length} staff accounts are active. Deactivated staff cannot
              log in.
            </p>
          </div>
          <Button variant="soft" size="sm" onClick={() => comingSoon('Inviting staff')}>
            Invite staff
          </Button>
        </CardHeader>
        <CardBody>
          <ul className="divide-y divide-ink-100">
            {staff.map((member) => (
              <li
                key={member.id}
                className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap"
              >
                <Avatar name={member.name} color={member.avatarColor} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink-900">{member.name}</p>
                  <p className="truncate text-xs text-ink-500">{member.email}</p>
                  <p className="text-xs text-ink-400">
                    {member.assignedClass ? demoClassLabel() : 'No class assigned'}
                  </p>
                </div>
                <Badge tone={member.active ? 'success' : 'neutral'} dot>
                  {member.active ? 'Active' : 'Deactivated'}
                </Badge>
                <Switch
                  checked={member.active}
                  label={`${member.active ? 'Deactivate' : 'Activate'} ${member.name}`}
                  onChange={() => onToggle(member.id, member.name, member.active)}
                />
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary-600" />
              WhatsApp
            </CardTitle>
            <Badge tone="warning">Simulated</Badge>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-ink-600">
              Messages in this demo are simulated. No real WhatsApp message is sent, and the
              delivery statuses are generated locally.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => comingSoon('WhatsApp connection')}>
                Connect WhatsApp number
              </Button>
              <Button variant="outline" size="sm" onClick={() => comingSoon('Message templates')}>
                Manage templates
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary-600" />
              Demo data
            </CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-ink-600">
              Your changes are saved in this browser only. {messages.length} messages are currently
              stored. Reset restores the original sample class and keeps you signed in.
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-ink-500">
              <ShieldCheck className="h-4 w-4 text-success-600" />
              No data leaves this device.
            </div>
            <div className="mt-3">
              <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-4 w-4" />
                Reset demo data
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo data?"
        description="All changes you made will be cleared and the original class data will be restored."
        icon={<RotateCcw className="h-5 w-5" />}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
                toast('Demo data reset', 'success', 'Grade 7 - Section A has been restored.');
              }}
            >
              Reset data
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-600">
          Students, attendance, homework, marks, remarks, messages and staff access will return to
          their seeded values.
        </p>
      </Modal>
    </div>
  );
}
