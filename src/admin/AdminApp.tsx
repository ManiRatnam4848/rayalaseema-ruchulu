import type { Session } from '@supabase/supabase-js';
import { CalendarClock, ClipboardList, LogOut, Settings2, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { LOGO_IMAGE_PATH } from '../data/menuData';
import { supabase } from '../lib/supabase';
import { checkIsAdmin, friendlyError } from './adminApi';
import { CateringTab } from './CateringTab';
import { DetailsTab } from './DetailsTab';
import { HoursTab } from './HoursTab';
import { MenuTab } from './MenuTab';
import { SpecialsTab } from './SpecialsTab';
import { Button, Card, ErrorBox, Field, TextInput, ToastProvider } from './ui';

/** Keeps search engines away from the admin pages. */
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = 'Admin · Rayalaseema Ruchulu';
    return () => {
      meta.remove();
      document.title = previousTitle;
    };
  }, []);
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#231F20]">
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signInError) setError(/invalid/i.test(signInError.message) ? 'Wrong email or password.' : friendlyError(signInError));
  };

  const resetPassword = async () => {
    if (!supabase) return;
    if (!email.trim()) {
      setError('Type your email above first, then press "Forgot password".');
      return;
    }
    setError('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    if (resetError) setError(friendlyError(resetError));
    else setNotice('If that email belongs to an admin, a reset link is on its way. Check your inbox.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm">
        <img src={LOGO_IMAGE_PATH} alt="Rayalaseema Ruchulu" className="mx-auto h-20 w-auto" />
        <h1 className="mt-3 text-center font-serif text-2xl font-semibold text-[#4A0E14]">Admin sign in</h1>
        <form onSubmit={signIn} className="mt-6 space-y-4">
          <Field label="Email">
            <TextInput type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Password">
            <TextInput
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>
          <ErrorBox message={error} />
          {notice && <p className="text-sm text-[#1F5135]">{notice}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
          <button type="button" onClick={resetPassword} className="w-full text-center text-sm text-[#4A0E14] underline">
            Forgot password
          </button>
        </form>
        <Link to="/" className="mt-6 block text-center text-xs text-[#231F20]/60 underline">
          Back to the website
        </Link>
      </Card>
    </div>
  );
}

function SetNewPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (password.length < 10) {
      setError('Use at least 10 characters.');
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(friendlyError(updateError));
    else onDone();
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Choose a new password</h1>
        <form onSubmit={save} className="mt-5 space-y-4">
          <Field label="New password" hint="At least 10 characters.">
            <TextInput type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <ErrorBox message={error} />
          <Button type="submit" disabled={busy} className="w-full">
            Save password
          </Button>
        </form>
      </Card>
    </div>
  );
}

const TABS = [
  { to: '/admin/menu', label: 'Menu', Icon: UtensilsCrossed },
  { to: '/admin/specials', label: 'Specials', Icon: Sparkles },
  { to: '/admin/hours', label: 'Hours', Icon: CalendarClock },
  { to: '/admin/catering', label: 'Catering', Icon: ClipboardList },
  { to: '/admin/details', label: 'Details', Icon: Settings2 },
] as const;

function Dashboard({ email }: { email: string }) {
  return (
    <div className="mx-auto max-w-6xl px-3 pb-24 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-3">
          <img src={LOGO_IMAGE_PATH} alt="" className="h-11 w-auto" />
          <div>
            <p className="font-serif text-lg font-semibold leading-tight text-[#4A0E14]">Rayalaseema Ruchulu</p>
            <p className="text-xs text-[#231F20]/60">Admin · {email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" rel="noreferrer" className="text-sm text-[#4A0E14] underline">
            View website
          </a>
          <Button variant="secondary" onClick={() => supabase?.auth.signOut()}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </header>

      <nav aria-label="Admin sections" className="sticky top-0 z-20 -mx-3 mb-5 overflow-x-auto bg-[#F5F1E8]/95 px-3 py-2 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex gap-1.5">
          {TABS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-[#4A0E14] text-[#FAF7F2]' : 'bg-white text-[#4A0E14] hover:bg-[#4A0E14]/5'
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <Routes>
        <Route index element={<Navigate to="/admin/menu" replace />} />
        <Route path="menu" element={<MenuTab />} />
        <Route path="specials" element={<SpecialsTab />} />
        <Route path="hours" element={<HoursTab />} />
        <Route path="catering" element={<CateringTab />} />
        <Route path="details" element={<DetailsTab />} />
        <Route path="*" element={<Navigate to="/admin/menu" replace />} />
      </Routes>
    </div>
  );
}

export default function AdminApp() {
  useNoIndex();
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecked(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setSession(next);
      setChecked(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      return;
    }
    checkIsAdmin()
      .then(setIsAdmin)
      .catch(() => setIsAdmin(false));
  }, [session]);

  if (!supabase) {
    return (
      <Shell>
        <div className="flex min-h-screen items-center justify-center px-4">
          <Card className="max-w-md text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">Admin is not connected yet</h1>
            <p className="mt-2 text-sm text-[#231F20]/75">
              This copy of the website has no database settings, so there is nothing to manage here.
            </p>
          </Card>
        </div>
      </Shell>
    );
  }

  if (!checked) return <Shell>{null}</Shell>;
  if (recovering && session) return <Shell><SetNewPassword onDone={() => setRecovering(false)} /></Shell>;
  if (!session) return <Shell><SignIn /></Shell>;
  if (isAdmin === null) return <Shell><p className="p-8 text-center text-sm">Checking your access…</p></Shell>;
  if (!isAdmin) {
    return (
      <Shell>
        <div className="flex min-h-screen items-center justify-center px-4">
          <Card className="max-w-md text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#4A0E14]">No admin access</h1>
            <p className="mt-2 text-sm text-[#231F20]/75">
              You are signed in as {session.user.email}, but this account is not an admin of the website.
            </p>
            <Button className="mt-4" variant="secondary" onClick={() => supabase?.auth.signOut()}>
              Sign out
            </Button>
          </Card>
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <Dashboard email={session.user.email ?? ''} />
    </Shell>
  );
}
