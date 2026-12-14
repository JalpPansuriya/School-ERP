import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { DEMO_CREDENTIALS, SCHOOL } from '@/data/constants';
import { useErpStore } from '@/store/useErpStore';
import { comingSoon } from '@/lib/toast';
import { cn } from '@/lib/cn';
import type { Role } from '@/types';

export default function Login() {
  const currentUserId = useErpStore((state) => state.currentUserId);
  const login = useErpStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState<Role>('admin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (currentUserId) {
    const target = (location.state as { from?: string } | null)?.from ?? '/dashboard';
    return <Navigate to={target} replace />;
  }

  const fillDemo = (nextRole: Role) => {
    const demo = DEMO_CREDENTIALS.find((item) => item.role === nextRole)!;
    setRole(nextRole);
    setIdentifier(demo.email);
    setPassword(demo.password);
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Enter your email/phone and password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    window.setTimeout(() => {
      const result = login(identifier, password, role);
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error ?? 'Unable to sign in.');
        return;
      }
      const target = (location.state as { from?: string } | null)?.from ?? '/dashboard';
      navigate(target, { replace: true });
    }, 250);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F0FB] px-4 py-8 sm:py-12">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-primary-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-10 top-16 hidden h-24 w-24 rounded-[2rem] border border-primary-200/70 sm:block" />

      <div className="relative w-full max-w-[470px]">
        <div className="rounded-3xl border border-white/70 bg-white/95 p-6 shadow-pop backdrop-blur sm:p-9">
          <div className="flex flex-col items-center text-center">
            <LogoMark className="h-16 w-16" />
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[28px]">
              {SCHOOL.name}
            </h1>
            <p className="mt-1 text-sm text-ink-500">{SCHOOL.systemName}</p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-1 rounded-2xl border border-ink-200 bg-ink-50/60 p-1.5">
            {(
              [
                { id: 'admin' as const, label: 'Admin', icon: ShieldCheck },
                { id: 'staff' as const, label: 'Staff', icon: Users },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setRole(item.id);
                    setError(null);
                  }}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition focus-ring',
                    active
                      ? 'bg-primary-100 text-primary-700 shadow-[inset_0_0_0_1px_rgba(124,58,237,0.2)]'
                      : 'text-ink-500 hover:text-ink-800',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="login-id" className="sr-only">
                Email or phone number
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="login-id"
                  value={identifier}
                  onChange={(event) => {
                    setIdentifier(event.target.value);
                    setError(null);
                  }}
                  placeholder="Email or Phone Number"
                  autoComplete="username"
                  className="field-control h-12 pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="sr-only">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError(null);
                  }}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="field-control h-12 pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => comingSoon('Forgot password')}
                  className="text-xs font-semibold text-primary-700 transition hover:text-primary-800"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-danger-500/20 bg-danger-50 px-3.5 py-2.5 text-sm text-danger-600"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            ) : null}

            <Button type="submit" size="lg" fullWidth loading={submitting}>
              Login
            </Button>
          </form>

          <div className="mt-6 rounded-2xl border border-dashed border-primary-200 bg-primary-50/50 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary-700">
              <Sparkles className="h-3.5 w-3.5" />
              Demo logins
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {DEMO_CREDENTIALS.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => fillDemo(demo.role)}
                  className="rounded-xl border border-white bg-white px-3 py-2 text-left shadow-sm transition hover:border-primary-200 hover:bg-primary-50/60 focus-ring"
                >
                  <span className="block text-xs font-bold text-ink-800">
                    {demo.label} · {demo.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-ink-500">{demo.email}</span>
                  <span className="block text-[11px] text-ink-400">Password: {demo.password}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-ink-400">
              Tap a card to fill the form. WhatsApp sending is simulated.
            </p>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-ink-400">
          Bright Future School · Demo build · Data stays in this browser
        </p>
      </div>
    </div>
  );
}
