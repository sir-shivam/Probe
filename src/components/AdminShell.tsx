'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  Award,
  Users,
  LogOut,
  Menu,
  X,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/format';

const NAV = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/ambassadors', label: 'Campus Ambassadors', icon: Award },
  { href: '/users', label: 'All Users', icon: Users },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#050b24] text-[#f4f6ff]">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-indigo-200/15 bg-[#080f2e] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-indigo-200/10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#3253dc] to-[#6f8bff] shadow-lg shadow-[#3253dc]/40">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-wide text-white font-[family-name:var(--font-space-grotesk)]">
                PROBE 2027
              </p>
              <p className="text-[11px] font-medium text-[#98a4d8] uppercase tracking-wider">
                Admin Console
              </p>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden rounded-lg p-1.5 text-[#98a4d8] hover:bg-white/5 hover:text-white"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#3253dc] text-white shadow-md shadow-[#3253dc]/35'
                    : 'text-[#aeb8e6] hover:bg-white/5 hover:text-white'
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-indigo-200/10 space-y-2.5">
          <div className="flex items-center gap-2 rounded-xl bg-white/[0.03] border border-indigo-200/10 px-3 py-2 text-xs text-[#98a4d8]">
            <Database className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">Shared MongoDB (.env)</span>
          </div>
          <div className="px-1">
            <p className="text-[11px] uppercase tracking-wider text-[#6f7db8]">Signed in as</p>
            <p className="text-xs font-medium text-[#e4e9ff] truncate">{adminEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-indigo-200/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[#cdd6ff] hover:bg-rose-500/15 hover:text-rose-200 hover:border-rose-400/30 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between h-14 px-4 border-b border-indigo-200/15 bg-[#080f2e]/95 backdrop-blur">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-[#cdd6ff] hover:bg-white/5"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold tracking-wide font-[family-name:var(--font-space-grotesk)]">
            PROBE 2027 Admin
          </span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
