'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  X,
  Phone,
  Mail,
  Building2,
  MapPin,
  GraduationCap,
  Copy,
  Check,
  AlertCircle,
  MailCheck,
  MailWarning,
  Ticket,
  Home,
} from 'lucide-react';
import { AmbassadorStatusBadge, type AmbassadorStatus } from './StatusBadge';
import { downloadCsv, formatDate, formatDateTime } from '@/lib/format';

interface Ambassador {
  id: string;
  applicationId: string;
  email: string;
  name: string;
  phone: string;
  contact2: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  promotionIdea: string;
  status: AmbassadorStatus;
  emailSent: boolean;
  createdAt: string;
  userRoll: string;
  userProvider: string;
  userProfileDone: boolean;
  ticketCount: number;
  accommodationCount: number;
}

const STATUS_OPTIONS: Array<'All' | AmbassadorStatus> = [
  'All',
  'Confirmed',
  'In Review',
  'Selected',
  'Rejected',
];

export function AmbassadorsClient() {
  const [rows, setRows] = useState<Ambassador[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AmbassadorStatus>('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name' | 'college'>('newest');
  const [selected, setSelected] = useState<Ambassador | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ambassadors', { cache: 'no-store' });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Could not load ambassador records.');
      setRows(j.ambassadors || []);
      setSelected((prev) =>
        prev
          ? (j.ambassadors || []).find((a: Ambassador) => a.applicationId === prev.applicationId) || null
          : null
      );
    } catch (e) {
      setError((e as Error).message || 'Could not load ambassador records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cities = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => {
      if (r.city) s.add(r.city.trim());
    });
    return ['All', ...Array.from(s).sort()];
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (cityFilter !== 'All' && r.city.trim() !== cityFilter) return false;
        if (!q) return true;
        return [
          r.applicationId,
          r.name,
          r.email,
          r.phone,
          r.contact2,
          r.college,
          r.city,
          r.dept,
          r.year,
          r.promotionIdea,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'college') return a.college.localeCompare(b.college);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [rows, search, statusFilter, cityFilter, sortBy]);

  const handleStatusChange = async (applicationId: string, nextStatus: AmbassadorStatus) => {
    setUpdatingId(applicationId);
    try {
      const res = await fetch(`/api/ambassadors/${encodeURIComponent(applicationId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Could not update status.');
      setRows((prev) =>
        prev.map((r) => (r.applicationId === applicationId ? { ...r, status: nextStatus } : r))
      );
      setSelected((prev) =>
        prev && prev.applicationId === applicationId ? { ...prev, status: nextStatus } : prev
      );
    } catch (e) {
      alert((e as Error).message || 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1400);
    });
  };

  const exportCsv = () => {
    downloadCsv(
      `probe27-ambassadors-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Application ID',
        'Name',
        'Email',
        'Phone',
        'Contact 2',
        'College',
        'City',
        'Department',
        'Year',
        'Status',
        'Email Sent',
        'Roll Number',
        'Event Tickets',
        'Accommodation Tickets',
        'Promotion Idea',
        'Applied At',
      ],
      filtered.map((r) => [
        r.applicationId,
        r.name,
        r.email,
        r.phone,
        r.contact2,
        r.college,
        r.city,
        r.dept,
        r.year,
        r.status,
        r.emailSent ? 'Yes' : 'No',
        r.userRoll,
        r.ticketCount,
        r.accommodationCount,
        r.promotionIdea,
        r.createdAt,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
            Campus Ambassadors
          </h1>
          <p className="mt-1 text-sm text-[#98a4d8]">
            {filtered.length} of {rows.length} applications shown. Click any row to view full details &amp; promotion pitch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#e4e9ff] hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!filtered.length}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3253dc] hover:bg-[#3d60f0] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#3253dc]/30 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#6f7db8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search name, email, phone, college, city, ID, or pitch…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-indigo-200/15 bg-[#050b24]/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#5f6ea8] focus:border-[#6f8bff] focus:outline-none focus:ring-2 focus:ring-[#3253dc]/40"
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | AmbassadorStatus)}
            className="rounded-xl border border-indigo-200/15 bg-[#050b24]/80 px-3 py-2.5 text-sm text-white focus:border-[#6f8bff] focus:outline-none"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s} className="bg-[#0a1236]">
                Status: {s}
              </option>
            ))}
          </select>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-indigo-200/15 bg-[#050b24]/80 px-3 py-2.5 text-sm text-white focus:border-[#6f8bff] focus:outline-none"
          >
            {cities.map((c) => (
              <option key={c} value={c} className="bg-[#0a1236]">
                City: {c}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-indigo-200/15 bg-[#050b24]/80 px-3 py-2.5 text-sm text-white focus:border-[#6f8bff] focus:outline-none"
          >
            <option value="newest" className="bg-[#0a1236]">Sort: Newest</option>
            <option value="oldest" className="bg-[#0a1236]">Sort: Oldest</option>
            <option value="name" className="bg-[#0a1236]">Sort: Name</option>
            <option value="college" className="bg-[#0a1236]">Sort: College</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-indigo-200/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-[#98a4d8]">
                <th className="py-3.5 px-4">Applicant</th>
                <th className="py-3.5 px-4">App ID</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">College &amp; City</th>
                <th className="py-3.5 px-4">Dept / Year</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-200/10 text-sm">
              {loading && !rows.length ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#98a4d8]">
                    Loading Campus Ambassador registrations…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#98a4d8]">
                    No ambassador applications match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr
                    key={r.applicationId}
                    onClick={() => setSelected(r)}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{r.name}</p>
                      <p className="text-xs text-[#98a4d8]">{r.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs rounded-lg bg-white/[0.05] px-2 py-1 text-[#b9c6ff]">
                        {r.applicationId}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#dfe5ff] tabular-nums">
                      <div>{r.phone}</div>
                      {r.contact2 && <div className="text-[#98a4d8]">{r.contact2}</div>}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-[#e4e9ff] max-w-[240px] truncate">{r.college}</p>
                      <p className="text-xs text-[#98a4d8]">{r.city}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#dfe5ff]">
                      <div>{r.dept}</div>
                      <div className="text-[#98a4d8]">Year {r.year}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <AmbassadorStatusBadge status={r.status} />
                        {r.emailSent ? (
                          <span title="Confirmation email sent">
                            <MailCheck className="h-3.5 w-3.5 text-emerald-400" />
                          </span>
                        ) : (
                          <span title="Email not sent">
                            <MailWarning className="h-3.5 w-3.5 text-amber-400" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#98a4d8] whitespace-nowrap">
                      {formatDate(r.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <aside className="relative z-10 w-full max-w-lg bg-[#080f2e] border-l border-indigo-200/15 h-full overflow-y-auto shadow-2xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-indigo-200/10 pb-4">
              <div>
                <p className="font-mono text-xs text-[#8aa2ff]">{selected.applicationId}</p>
                <h2 className="mt-1 text-xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  {selected.name}
                </h2>
                <p className="text-xs text-[#98a4d8] mt-0.5">
                  Applied {formatDateTime(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-[#98a4d8] hover:bg-white/5 hover:text-white cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Update status */}
            <div className="rounded-2xl border border-indigo-200/15 bg-white/[0.03] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8] mb-2.5">
                Application Status
              </p>
              <div className="flex flex-wrap gap-2">
                {(['Confirmed', 'In Review', 'Selected', 'Rejected'] as AmbassadorStatus[]).map((st) => {
                  const active = selected.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      disabled={updatingId === selected.applicationId || active}
                      onClick={() => handleStatusChange(selected.applicationId, st)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                        active
                          ? 'border-[#6f8bff] bg-[#3253dc] text-white'
                          : 'border-indigo-200/15 bg-white/[0.03] text-[#aeb8e6] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact info */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8]">
                Contact Details
              </h3>
              <div className="space-y-2">
                <DetailRow
                  icon={Mail}
                  label="Email"
                  value={selected.email}
                  onCopy={() => copyText('email', selected.email)}
                  copied={copiedKey === 'email'}
                />
                <DetailRow
                  icon={Phone}
                  label="Contact 1"
                  value={selected.phone}
                  onCopy={() => copyText('phone1', selected.phone)}
                  copied={copiedKey === 'phone1'}
                />
                {selected.contact2 && (
                  <DetailRow
                    icon={Phone}
                    label="Contact 2"
                    value={selected.contact2}
                    onCopy={() => copyText('phone2', selected.contact2)}
                    copied={copiedKey === 'phone2'}
                  />
                )}
              </div>
            </div>

            {/* Academic info */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8]">
                College &amp; Academics
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase text-[#7c8bc7]">
                    <Building2 className="h-3.5 w-3.5" /> College
                  </div>
                  <p className="mt-1 text-sm font-medium text-white">{selected.college}</p>
                </div>
                <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase text-[#7c8bc7]">
                    <MapPin className="h-3.5 w-3.5" /> City
                  </div>
                  <p className="mt-1 text-sm font-medium text-white">{selected.city}</p>
                </div>
                <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase text-[#7c8bc7]">
                    <GraduationCap className="h-3.5 w-3.5" /> Dept / Year
                  </div>
                  <p className="mt-1 text-sm font-medium text-white">
                    {selected.dept} · Year {selected.year}
                  </p>
                </div>
                <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                  <div className="text-[11px] uppercase text-[#7c8bc7]">Roll Number</div>
                  <p className="mt-1 text-sm font-medium text-white">
                    {selected.userRoll || '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Linked activity */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                <Ticket className="h-4 w-4 text-cyan-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-white tabular-nums">{selected.ticketCount}</p>
                <p className="text-[11px] text-[#98a4d8]">Event Tickets</p>
              </div>
              <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                <Home className="h-4 w-4 text-sky-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-white tabular-nums">{selected.accommodationCount}</p>
                <p className="text-[11px] text-[#98a4d8]">Stay Tickets</p>
              </div>
              <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
                <MailCheck className={`h-4 w-4 mx-auto mb-1 ${selected.emailSent ? 'text-emerald-400' : 'text-amber-400'}`} />
                <p className="text-sm font-bold text-white mt-0.5">{selected.emailSent ? 'Sent' : 'Not sent'}</p>
                <p className="text-[11px] text-[#98a4d8]">Confirm Mail</p>
              </div>
            </div>

            {/* Promotion pitch */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8]">
                Promotion Idea / Pitch
              </h3>
              <div className="rounded-2xl border border-indigo-200/10 bg-[#050b24]/70 p-4 text-sm leading-relaxed text-[#dfe5ff] whitespace-pre-wrap">
                {selected.promotionIdea}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  onCopy,
  copied,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200/10 bg-white/[0.02] px-3.5 py-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon className="h-4 w-4 text-[#6f8bff] shrink-0" />
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-[#7c8bc7]">{label}</p>
          <p className="text-sm text-white truncate">{value}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="rounded-lg p-1.5 text-[#98a4d8] hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
        title={`Copy ${label}`}
      >
        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
