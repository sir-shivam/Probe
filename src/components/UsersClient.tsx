'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  X,
  AlertCircle,
  Award,
  Ticket,
  Home,
  ShoppingBag,
  FileBadge,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import {
  AmbassadorStatusBadge,
  PaymentBadge,
  ProfileBadge,
  ProviderBadge,
} from './StatusBadge';
import { downloadCsv, formatDate, formatDateTime, formatMoney } from '@/lib/format';

interface UserSummary {
  id: string;
  email: string;
  name: string;
  provider: string;
  profileDone: boolean;
  college: string;
  roll: string;
  dept: string;
  year: string;
  phone: string;
  city: string;
  state: string;
  createdAt: string;
  ambassador: { id: string; status: string } | null;
  counts: {
    registrations: number;
    stays: number;
    orders: number;
    tickets: number;
    accommodationTickets: number;
  };
  totalPaid: number;
}

interface UserDetailPayload {
  user: {
    email: string;
    name: string;
    provider: string;
    profileDone: boolean;
    college: string;
    roll: string;
    dept: string;
    year: string;
    phone: string;
    city: string;
    state: string;
    createdAt: string;
  } | null;
  ambassador: {
    applicationId: string;
    phone: string;
    contact2: string;
    college: string;
    city: string;
    dept: string;
    year: string;
    promotionIdea: string;
    status: string;
    emailSent: boolean;
    createdAt: string;
  } | null;
  registrations: {
    regId: string;
    events: string[];
    workshops: string[];
    amount: number;
    status: string;
    paid: boolean;
    createdAt: string;
  }[];
  stays: {
    stayId: string;
    hostel: string;
    arrival: string;
    days: number;
    gender: string;
    amount: number;
    status: string;
    paid: boolean;
    createdAt: string;
  }[];
  orders: {
    orderId: string;
    itemsSummary: string;
    total: number;
    status: string;
    paid: boolean;
    createdAt: string;
  }[];
  tickets: {
    bookingId: string;
    ticketName: string;
    ticketKind: string;
    items: string[];
    amountPaid: number;
    currency: string;
    checkedIn: boolean;
    lastCheckInTime: string;
    teamName: string;
    ticketUrl: string;
    invoiceUrl: string;
    status: string;
    createdAt: string;
  }[];
  accommodationTickets: {
    bookingId: string;
    ticketName: string;
    days: number;
    amountPaid: number;
    currency: string;
    checkedIn: boolean;
    ticketUrl: string;
    invoiceUrl: string;
    status: string;
    createdAt: string;
  }[];
  certificates: {
    item: string;
    type: string;
    released: boolean;
    link: string;
  }[];
}

export function UsersClient() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [profileFilter, setProfileFilter] = useState<'all' | 'complete' | 'incomplete'>('all');
  const [ambFilter, setAmbFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [providerFilter, setProviderFilter] = useState<'all' | 'credentials' | 'google'>('all');

  const [activeEmail, setActiveEmail] = useState<string | null>(null);
  const [detail, setDetail] = useState<UserDetailPayload | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/users', { cache: 'no-store' });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Could not load users.');
      setUsers(j.users || []);
    } catch (e) {
      setError((e as Error).message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openUser = async (email: string) => {
    setActiveEmail(email);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(email)}`, { cache: 'no-store' });
      const j = await res.json();
      if (j.ok) setDetail(j);
    } catch {
      // handled gracefully by null state
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (profileFilter === 'complete' && !u.profileDone) return false;
      if (profileFilter === 'incomplete' && u.profileDone) return false;
      if (ambFilter === 'yes' && !u.ambassador) return false;
      if (ambFilter === 'no' && u.ambassador) return false;
      if (providerFilter !== 'all' && u.provider !== providerFilter) return false;
      if (!q) return true;
      return [u.name, u.email, u.phone, u.college, u.roll, u.dept, u.city, u.state, u.ambassador?.id || '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [users, search, profileFilter, ambFilter, providerFilter]);

  const exportCsv = () => {
    downloadCsv(
      `probe27-users-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Name',
        'Email',
        'Phone',
        'College',
        'Roll Number',
        'Department',
        'Year',
        'City',
        'State',
        'Provider',
        'Profile Complete',
        'Ambassador ID',
        'Ambassador Status',
        'Event Tickets',
        'Stay Tickets',
        'Registrations',
        'Orders',
        'Total Paid (INR)',
        'Joined At',
      ],
      filtered.map((u) => [
        u.name,
        u.email,
        u.phone,
        u.college,
        u.roll,
        u.dept,
        u.year,
        u.city,
        u.state,
        u.provider,
        u.profileDone ? 'Yes' : 'No',
        u.ambassador?.id || '',
        u.ambassador?.status || '',
        u.counts.tickets,
        u.counts.accommodationTickets,
        u.counts.registrations,
        u.counts.orders,
        u.totalPaid,
        u.createdAt,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
            All Users
          </h1>
          <p className="mt-1 text-sm text-[#98a4d8]">
            {filtered.length} of {users.length} users shown. Click any row to inspect their complete profile, ambassador application, tickets &amp; orders.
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
            placeholder="Search name, email, phone, college, roll number, city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-indigo-200/15 bg-[#050b24]/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#5f6ea8] focus:border-[#6f8bff] focus:outline-none focus:ring-2 focus:ring-[#3253dc]/40"
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select
            value={profileFilter}
            onChange={(e) => setProfileFilter(e.target.value as typeof profileFilter)}
            className="rounded-xl border border-indigo-200/15 bg-[#050b24]/80 px-3 py-2.5 text-sm text-white focus:border-[#6f8bff] focus:outline-none"
          >
            <option value="all" className="bg-[#0a1236]">Profile: All</option>
            <option value="complete" className="bg-[#0a1236]">Profile: Complete</option>
            <option value="incomplete" className="bg-[#0a1236]">Profile: Incomplete</option>
          </select>
          <select
            value={ambFilter}
            onChange={(e) => setAmbFilter(e.target.value as typeof ambFilter)}
            className="rounded-xl border border-indigo-200/15 bg-[#050b24]/80 px-3 py-2.5 text-sm text-white focus:border-[#6f8bff] focus:outline-none"
          >
            <option value="all" className="bg-[#0a1236]">Ambassador: All</option>
            <option value="yes" className="bg-[#0a1236]">Ambassadors only</option>
            <option value="no" className="bg-[#0a1236]">Non-ambassadors</option>
          </select>
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value as typeof providerFilter)}
            className="rounded-xl border border-indigo-200/15 bg-[#050b24]/80 px-3 py-2.5 text-sm text-white focus:border-[#6f8bff] focus:outline-none"
          >
            <option value="all" className="bg-[#0a1236]">Auth: All</option>
            <option value="credentials" className="bg-[#0a1236]">Auth: Email</option>
            <option value="google" className="bg-[#0a1236]">Auth: Google</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-indigo-200/15 bg-[#0a1236] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead>
              <tr className="border-b border-indigo-200/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-[#98a4d8]">
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Phone &amp; Roll</th>
                <th className="py-3.5 px-4">College</th>
                <th className="py-3.5 px-4">Profile / Auth</th>
                <th className="py-3.5 px-4">Ambassador</th>
                <th className="py-3.5 px-4">Activity</th>
                <th className="py-3.5 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-200/10 text-sm">
              {loading && !users.length ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#98a4d8]">
                    Loading users…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#98a4d8]">
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => openUser(u.email)}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{u.name}</p>
                      <p className="text-xs text-[#98a4d8]">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#dfe5ff] tabular-nums">
                      <div>{u.phone || '—'}</div>
                      <div className="text-[#98a4d8]">{u.roll || '—'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-[#e4e9ff] max-w-[220px] truncate">{u.college || '—'}</p>
                      <p className="text-xs text-[#98a4d8]">
                        {[u.dept, u.year ? `Year ${u.year}` : ''].filter(Boolean).join(' · ') || '—'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <ProfileBadge done={u.profileDone} />
                        <ProviderBadge provider={u.provider} />
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.ambassador ? (
                        <AmbassadorStatusBadge status={u.ambassador.status} />
                      ) : (
                        <span className="text-xs text-[#6f7db8]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#dfe5ff]">
                      <div className="flex items-center gap-2">
                        <span title="Event tickets" className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5 tabular-nums">
                          <Ticket className="h-3 w-3 text-cyan-400" />
                          {u.counts.tickets}
                        </span>
                        <span title="Accommodation tickets" className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5 tabular-nums">
                          <Home className="h-3 w-3 text-sky-400" />
                          {u.counts.accommodationTickets}
                        </span>
                        {u.totalPaid > 0 && (
                          <span className="text-emerald-300 font-semibold tabular-nums">
                            {formatMoney(u.totalPaid)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#98a4d8] whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail Drawer */}
      {activeEmail && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setActiveEmail(null)}
          />
          <aside className="relative z-10 w-full max-w-xl bg-[#080f2e] border-l border-indigo-200/15 h-full overflow-y-auto shadow-2xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-indigo-200/10 pb-4">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-white truncate font-[family-name:var(--font-space-grotesk)]">
                  {detail?.user?.name || activeEmail}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-[#98a4d8] truncate">{activeEmail}</p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeEmail);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1200);
                    }}
                    className="text-[#98a4d8] hover:text-white cursor-pointer"
                    title="Copy email"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveEmail(null)}
                className="rounded-lg p-2 text-[#98a4d8] hover:bg-white/5 hover:text-white cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailLoading ? (
              <p className="text-sm text-[#98a4d8] py-8 text-center">Loading user details…</p>
            ) : !detail ? (
              <p className="text-sm text-rose-300 py-8 text-center">Could not load details.</p>
            ) : (
              <>
                {/* Profile Grid */}
                {detail.user && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8]">
                      Account &amp; Personal Details
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 text-sm">
                      <InfoBox label="College" value={detail.user.college} />
                      <InfoBox label="Roll Number" value={detail.user.roll} />
                      <InfoBox label="Department" value={detail.user.dept} />
                      <InfoBox label="Year" value={detail.user.year ? `Year ${detail.user.year}` : ''} />
                      <InfoBox label="Phone" value={detail.user.phone} />
                      <InfoBox label="City / State" value={[detail.user.city, detail.user.state].filter(Boolean).join(', ')} />
                      <InfoBox label="Sign-in Method" value={detail.user.provider === 'credentials' ? 'Email / Password' : detail.user.provider} />
                      <InfoBox label="Joined" value={formatDateTime(detail.user.createdAt)} />
                    </div>
                  </section>
                )}

                {/* Ambassador Section */}
                {detail.ambassador && (
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8] flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-[#6f8bff]" />
                        Campus Ambassador ({detail.ambassador.applicationId})
                      </h3>
                      <AmbassadorStatusBadge status={detail.ambassador.status} />
                    </div>
                    <div className="rounded-2xl border border-[#6f8bff]/25 bg-[#3253dc]/10 p-4 space-y-2 text-xs">
                      <p className="text-[#dfe5ff]">
                        <strong>Contact:</strong> {detail.ambassador.phone}
                        {detail.ambassador.contact2 ? ` / ${detail.ambassador.contact2}` : ''}
                      </p>
                      <p className="text-[#dfe5ff]">
                        <strong>College:</strong> {detail.ambassador.college} ({detail.ambassador.city})
                      </p>
                      <p className="text-[#dfe5ff]">
                        <strong>Email Sent:</strong> {detail.ambassador.emailSent ? 'Yes' : 'No'}
                      </p>
                      <p className="text-[#cdd6ff] whitespace-pre-wrap pt-2 border-t border-indigo-200/10">
                        {detail.ambassador.promotionIdea}
                      </p>
                    </div>
                  </section>
                )}

                {/* KonfHub Event Tickets */}
                {detail.tickets.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8] flex items-center gap-1.5">
                      <Ticket className="h-3.5 w-3.5 text-cyan-400" />
                      Event &amp; Workshop Tickets ({detail.tickets.length})
                    </h3>
                    <div className="space-y-2">
                      {detail.tickets.map((t) => (
                        <div key={t.bookingId} className="rounded-xl border border-indigo-200/10 bg-white/[0.03] p-3.5 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-white">{t.ticketName}</span>
                            <PaymentBadge paid={t.status === 'Active'} status={t.status} />
                          </div>
                          <p className="text-[#98a4d8] font-mono">
                            {t.bookingId} · {formatMoney(t.amountPaid)} · {t.checkedIn ? 'Checked in' : 'Not checked in'}
                          </p>
                          {(t.ticketUrl || t.invoiceUrl) && (
                            <div className="flex gap-3 pt-1">
                              {t.ticketUrl && (
                                <a href={t.ticketUrl} target="_blank" rel="noopener noreferrer" className="text-[#8aa2ff] hover:text-white inline-flex items-center gap-1">
                                  Ticket <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              {t.invoiceUrl && (
                                <a href={t.invoiceUrl} target="_blank" rel="noopener noreferrer" className="text-[#8aa2ff] hover:text-white inline-flex items-center gap-1">
                                  Invoice <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Accommodation Tickets */}
                {detail.accommodationTickets.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8] flex items-center gap-1.5">
                      <Home className="h-3.5 w-3.5 text-sky-400" />
                      Accommodation Tickets ({detail.accommodationTickets.length})
                    </h3>
                    <div className="space-y-2">
                      {detail.accommodationTickets.map((a) => (
                        <div key={a.bookingId} className="rounded-xl border border-indigo-200/10 bg-white/[0.03] p-3.5 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-white">{a.ticketName}</span>
                            <PaymentBadge paid={a.status === 'Active'} status={a.status} />
                          </div>
                          <p className="text-[#98a4d8] font-mono">
                            {a.bookingId} · {a.days} day(s) · {formatMoney(a.amountPaid)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Website Form Registrations */}
                {detail.registrations.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8]">
                      Form Registrations ({detail.registrations.length})
                    </h3>
                    <div className="space-y-2">
                      {detail.registrations.map((r) => (
                        <div key={r.regId} className="rounded-xl border border-indigo-200/10 bg-white/[0.03] p-3.5 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-white">{r.regId}</span>
                            <PaymentBadge paid={r.paid} status={r.status} />
                          </div>
                          {r.events.length > 0 && <p className="text-[#dfe5ff]">Events: {r.events.join(', ')}</p>}
                          {r.workshops.length > 0 && <p className="text-[#dfe5ff]">Workshops: {r.workshops.join(', ')}</p>}
                          <p className="text-[#98a4d8]">{formatMoney(r.amount)} · {formatDate(r.createdAt)}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Stay Requests */}
                {detail.stays.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8]">
                      Accommodation Requests ({detail.stays.length})
                    </h3>
                    <div className="space-y-2">
                      {detail.stays.map((s) => (
                        <div key={s.stayId} className="rounded-xl border border-indigo-200/10 bg-white/[0.03] p-3.5 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-white">{s.stayId}</span>
                            <PaymentBadge paid={s.paid} status={s.status} />
                          </div>
                          <p className="text-[#dfe5ff]">{s.hostel} · {s.arrival} ({s.days} days)</p>
                          <p className="text-[#98a4d8]">{formatMoney(s.amount)}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Orders */}
                {detail.orders.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8] flex items-center gap-1.5">
                      <ShoppingBag className="h-3.5 w-3.5 text-amber-400" />
                      Shop Orders ({detail.orders.length})
                    </h3>
                    <div className="space-y-2">
                      {detail.orders.map((o) => (
                        <div key={o.orderId} className="rounded-xl border border-indigo-200/10 bg-white/[0.03] p-3.5 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-white">{o.orderId}</span>
                            <PaymentBadge paid={o.paid} status={o.status} />
                          </div>
                          <p className="text-[#dfe5ff]">{o.itemsSummary}</p>
                          <p className="text-[#98a4d8]">{formatMoney(o.total)}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Certificates */}
                {detail.certificates.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98a4d8] flex items-center gap-1.5">
                      <FileBadge className="h-3.5 w-3.5 text-emerald-400" />
                      Certificates ({detail.certificates.length})
                    </h3>
                    <div className="space-y-2">
                      {detail.certificates.map((c) => (
                        <div key={c.item} className="flex items-center justify-between rounded-xl border border-indigo-200/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                          <div>
                            <p className="font-semibold text-white">{c.item}</p>
                            <p className="text-[#98a4d8] capitalize">{c.type}</p>
                          </div>
                          <span className={c.released ? 'text-emerald-300 font-semibold' : 'text-[#98a4d8]'}>
                            {c.released ? 'Released' : 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-indigo-200/10 bg-white/[0.02] p-3">
      <p className="text-[10px] uppercase tracking-wider text-[#7c8bc7]">{label}</p>
      <p className="mt-1 text-xs sm:text-sm font-medium text-white break-words">
        {value || '—'}
      </p>
    </div>
  );
}
