'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, ArrowRight } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const j = await res.json();
      if (!j.ok) {
        setError(j.error || 'Invalid credentials.');
        setBusy(false);
        return;
      }
      router.replace('/');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_rgba(50,83,220,0.28),_transparent_60%),#050b24]">
      <div className="w-full max-w-md rounded-3xl border border-indigo-200/15 bg-[#0a1236]/90 backdrop-blur-xl p-8 shadow-2xl shadow-black/60">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#3253dc] to-[#6f8bff] shadow-lg shadow-[#3253dc]/40 mb-4">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
            PROBE 2027 Admin
          </h1>
          <p className="mt-1.5 text-sm text-[#98a4d8]">
            Sign in to view Campus Ambassadors and registered users.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#aeb8e6]">
              Admin Email
            </span>
            <div className="relative mt-1.5">
              <Mail className="h-4 w-4 text-[#6f7db8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@probenitt.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/15 bg-[#050b24]/80 pl-10 pr-4 py-3 text-sm text-white placeholder-[#5f6ea8] focus:border-[#6f8bff] focus:outline-none focus:ring-2 focus:ring-[#3253dc]/40"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#aeb8e6]">
              Password
            </span>
            <div className="relative mt-1.5">
              <Lock className="h-4 w-4 text-[#6f7db8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/15 bg-[#050b24]/80 pl-10 pr-4 py-3 text-sm text-white placeholder-[#5f6ea8] focus:border-[#6f8bff] focus:outline-none focus:ring-2 focus:ring-[#3253dc]/40"
              />
            </div>
          </label>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#3253dc] hover:bg-[#3d60f0] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3253dc]/35 transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Signing in…' : 'Sign in to Dashboard'}
            {!busy && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#7c8bc7]">
          Configure <code className="text-[#b9c6ff]">MONGODB_URI</code>,{' '}
          <code className="text-[#b9c6ff]">ADMIN_EMAIL</code> &amp;{' '}
          <code className="text-[#b9c6ff]">ADMIN_PASSWORD</code> in{' '}
          <code className="text-[#b9c6ff]">.env.local</code>.
        </p>
      </div>
    </div>
  );
}
