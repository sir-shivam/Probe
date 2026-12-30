'use client';

import { cn } from '@/lib/format';

export type AmbassadorStatus = 'Confirmed' | 'In Review' | 'Selected' | 'Rejected';

const AMBASSADOR_STYLES: Record<AmbassadorStatus, string> = {
  Confirmed: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
  'In Review': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Selected: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

export function AmbassadorStatusBadge({ status }: { status: string }) {
  const cls =
    AMBASSADOR_STYLES[status as AmbassadorStatus] ||
    'bg-slate-500/15 text-slate-300 border-slate-400/30';
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', cls)}>
      {status}
    </span>
  );
}

export function ProfileBadge({ done }: { done: boolean }) {
  return done ? (
    <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 whitespace-nowrap">
      Complete
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300 whitespace-nowrap">
      Incomplete
    </span>
  );
}

export function ProviderBadge({ provider }: { provider: string }) {
  const isGoogle = provider === 'google';
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize',
        isGoogle
          ? 'border-sky-400/30 bg-sky-500/10 text-sky-300'
          : 'border-indigo-400/30 bg-indigo-500/10 text-indigo-300'
      )}
    >
      {provider === 'credentials' ? 'Email' : provider}
    </span>
  );
}

export function PaymentBadge({ paid, status }: { paid: boolean; status: string }) {
  if (paid || status === 'Paid' || status === 'Active') {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
        {status === 'Active' ? 'Active' : 'Paid'}
      </span>
    );
  }
  if (status === 'Rejected' || status === 'Cancelled') {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
      {status || 'Pending'}
    </span>
  );
}
