'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Award,
  CheckCircle2,
  Ticket,
  Home,
  RefreshCw,
  ArrowUpRight,
  IndianRupee,
  MailCheck,
  AlertCircle,
  Database,
} from 'lucide-react';
import { AmbassadorStatusBadge, ProfileBadge, ProviderBadge } from './StatusBadge';
import { formatDate, formatMoney } from '@/lib/format';

interface StatsPayload {
  dbName: string;
  checkedAt: string;
  stats: {
    totalUsers: number;
    completedProfiles: number;
    incompleteProfiles: number;
    totalAmbassadors: number;
    ambassadorStatuses: Record<string, number>;
    ambassadorEmailsSent: number;
    totalRegistrations: number;
    totalStays: number;
    totalOrders: number;
    totalKonfhubTickets: number;
    totalAccommodationTickets: number;
    ticketRevenue: number;
  };
  topColleges: { college: string; count: number }[];
  recentAmbassadors: {
    id: string;
    applicationId: string;
    name: string;
    email: string;
    college: string;
    city: string;
    year: string;
    status: string;
    emailSent: boolean;
    createdAt: string;
  }[];
  recentUsers: {
    id: string;
    name: string;
    email: string;
    college: string;
    provider: string;
    profileDone: boolean;
    createdAt: string;
  }[];
}

export function OverviewClient() {
  const [data, setData] = useState<StatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/stats', { cache: 'no-store' });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Failed to load dashboard stats.');
      setData(j);
    } catch (e) {
      setError((e as Error).message || 'Could not connect to MongoDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
            Overview
          </h1>
          <p className="mt-1 text-sm text-[#98a4d8]">
            Live snapshot of Campus Ambassador registrations and all PROBE 2027 users.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {data && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
              <Database className="h-3.5 w-3.5" />
              DB: <strong className="font-semibold">{data.dbName}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#e4e9ff] hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-300" />
          <div>
            <p className="font-semibold">Database connection error</p>
            <p className="mt-0.5 text-rose-200/80">{error}</p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Campus Ambassadors"
          value={data?.stats.totalAmbassadors}
          sub={
            data
              ? `${data.stats.ambassadorEmailsSent} confirmation emails sent`
              : 'Loading…'
          }
          icon={Award}
          href="/ambassadors"
          accent="from-blue-500/25 to-indigo-500/10"
        />
        <KpiCard
          label="Total Registered Users"
          value={data?.stats.totalUsers}
          sub={
            data
              ? `${data.stats.completedProfiles} complete · ${data.stats.incompleteProfiles} pending`
              : 'Loading…'
          }
          icon={Users}
          href="/users"
          accent="from-violet-500/25 to-indigo-500/10"
        />
        <KpiCard
          label="Active Event Tickets"
          value={data?.stats.totalKonfhubTickets}
          sub={
            data
              ? `${data.stats.totalRegistrations} form registrations`
              : 'Loading…'
          }
          icon={Ticket}
          accent="from-cyan-500/25 to-blue-500/10"
        />
        <KpiCard
          label="Ticket Revenue"
          value={data ? formatMoney(data.stats.ticketRevenue) : undefined}
          sub={
            data
              ? `${data.stats.totalAccommodationTickets} hostel tickets · ${data.stats.totalOrders} shop orders`
              : 'Loading…'
          }
          icon={IndianRupee}
          accent="from-emerald-500/25 to-teal-500/10"
        />
      </div>

      {/* Status breakdown + Top colleges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
              Ambassador Status Breakdown
            </h2>
            <Link
              href="/ambassadors"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8aa2ff] hover:text-white"
            >
              Manage all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3.5">
            {(['Confirmed', 'In Review', 'Selected', 'Rejected'] as const).map((status) => {
              const count = data?.stats.ambassadorStatuses[status] || 0;
              const total = Math.max(1, data?.stats.totalAmbassadors || 0);
              const pct = data?.stats.totalAmbassadors ? Math.round((count / total) * 100) : 0;
              const barColor =
                status === 'Selected'
                  ? 'bg-emerald-400'
                  : status === 'In Review'
                    ? 'bg-amber-400'
                    : status === 'Rejected'
                      ? 'bg-rose-400'
                      : 'bg-[#6f8bff]';
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#dfe5ff]">{status}</span>
                    <span className="text-[#98a4d8] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-indigo-200/10 grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#aeb8e6]">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{data?.stats.completedProfiles ?? '—'} profiles complete</span>
            </div>
            <div className="flex items-center gap-2 text-[#aeb8e6]">
              <MailCheck className="h-4 w-4 text-[#6f8bff]" />
              <span>{data?.stats.ambassadorEmailsSent ?? '—'} emails sent</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
              Top Colleges (Ambassadors)
            </h2>
            <span className="text-xs text-[#98a4d8]">By applications</span>
          </div>
          {loading && !data ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 rounded-xl bg-white/[0.04] animate-pulse" />
              ))}
            </div>
          ) : data && data.topColleges.length > 0 ? (
            <ul className="space-y-2.5">
              {data.topColleges.map((c) => (
                <li
                  key={c.college}
                  className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200/10 bg-white/[0.02] px-3.5 py-2.5"
                >
                  <span className="text-sm text-[#e4e9ff] truncate">{c.college}</span>
                  <span className="rounded-full bg-[#3253dc]/25 border border-[#6f8bff]/30 px-2.5 py-0.5 text-xs font-bold text-[#b9c6ff] tabular-nums">
                    {c.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#98a4d8]">No ambassador applications yet.</p>
          )}
          <div className="mt-5 pt-4 border-t border-indigo-200/10 flex items-center gap-2 text-xs text-[#aeb8e6]">
            <Home className="h-4 w-4 text-sky-400" />
            <span>
              {data?.stats.totalStays ?? 0} stay requests · {data?.stats.totalAccommodationTickets ?? 0} accommodation tickets
            </span>
          </div>
        </div>
      </div>

      {/* Recent lists */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-indigo-200/10">
            <h2 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
              Recent Ambassador Applications
            </h2>
            <Link
              href="/ambassadors"
              className="text-xs font-semibold text-[#8aa2ff] hover:text-white inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-indigo-200/10">
            {data?.recentAmbassadors.length ? (
              data.recentAmbassadors.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-white/[0.02]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{a.name}</p>
                    <p className="text-xs text-[#98a4d8] truncate">
                      {a.college} · {a.city}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <AmbassadorStatusBadge status={a.status} />
                    <span className="text-[11px] text-[#7c8bc7]">{formatDate(a.createdAt)}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="px-5 py-8 text-center text-sm text-[#98a4d8]">
                {loading ? 'Loading…' : 'No applications found.'}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-indigo-200/10">
            <h2 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
              Recent Users
            </h2>
            <Link
              href="/users"
              className="text-xs font-semibold text-[#8aa2ff] hover:text-white inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-indigo-200/10">
            {data?.recentUsers.length ? (
              data.recentUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-white/[0.02]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{u.name}</p>
                    <p className="text-xs text-[#98a4d8] truncate">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ProviderBadge provider={u.provider} />
                    <ProfileBadge done={u.profileDone} />
                  </div>
                </div>
              ))
            ) : (
              <p className="px-5 py-8 text-center text-sm text-[#98a4d8]">
                {loading ? 'Loading…' : 'No users found.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  href,
  accent,
}: {
  label: string;
  value?: number | string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  accent: string;
}) {
  const inner = (
    <div
      className={`rounded-2xl border border-indigo-200/15 bg-gradient-to-br ${accent} bg-[#0a1236] p-5 transition-colors hover:border-[#6f8bff]/40`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#aeb8e6]">
          {label}
        </span>
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.07] text-[#b9c6ff]">
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>
      <p className="text-3xl font-bold tracking-tight text-white tabular-nums font-[family-name:var(--font-space-grotesk)]">
        {value === undefined ? '—' : value}
      </p>
      <p className="mt-1.5 text-xs text-[#98a4d8] truncate">{sub}</p>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
