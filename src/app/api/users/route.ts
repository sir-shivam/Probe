import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { connectDB } from '@/lib/mongodb';
import {
  User,
  CampusAmbassador,
  Registration,
  StayRequest,
  Order,
  KonfhubTicket,
  AccommodationTicket,
} from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();

    const [users, ambassadors, regs, stays, orders, tickets, accTickets] = await Promise.all([
      User.find({}, { passwordHash: 0, resetTokenHash: 0, resetTokenExpiry: 0 })
        .sort({ createdAt: -1 })
        .lean(),
      CampusAmbassador.find({}, { userEmail: 1, applicationId: 1, status: 1 }).lean(),
      Registration.find({}, { userEmail: 1, paid: 1 }).lean(),
      StayRequest.find({}, { userEmail: 1, paid: 1 }).lean(),
      Order.find({}, { userEmail: 1, paid: 1 }).lean(),
      KonfhubTicket.find({}, { userEmail: 1, status: 1, amountPaid: 1 }).lean(),
      AccommodationTicket.find({}, { userEmail: 1, status: 1, amountPaid: 1 }).lean(),
    ]);

    const ambMap = new Map(
      ambassadors.map((a) => [a.userEmail.toLowerCase(), { id: a.applicationId, status: a.status }])
    );

    const regCount = new Map<string, number>();
    for (const r of regs) {
      const k = r.userEmail.toLowerCase();
      regCount.set(k, (regCount.get(k) || 0) + 1);
    }

    const stayCount = new Map<string, number>();
    for (const s of stays) {
      const k = s.userEmail.toLowerCase();
      stayCount.set(k, (stayCount.get(k) || 0) + 1);
    }

    const orderCount = new Map<string, number>();
    for (const o of orders) {
      const k = o.userEmail.toLowerCase();
      orderCount.set(k, (orderCount.get(k) || 0) + 1);
    }

    const ticketCount = new Map<string, number>();
    const ticketPaidSum = new Map<string, number>();
    for (const t of tickets) {
      const k = t.userEmail.toLowerCase();
      if (t.status === 'Active') {
        ticketCount.set(k, (ticketCount.get(k) || 0) + 1);
        ticketPaidSum.set(k, (ticketPaidSum.get(k) || 0) + Number(t.amountPaid || 0));
      }
    }

    const accCount = new Map<string, number>();
    for (const a of accTickets) {
      const k = a.userEmail.toLowerCase();
      if (a.status === 'Active') {
        accCount.set(k, (accCount.get(k) || 0) + 1);
        ticketPaidSum.set(k, (ticketPaidSum.get(k) || 0) + Number(a.amountPaid || 0));
      }
    }

    const data = users.map((u) => {
      const email = u.email.toLowerCase();
      const amb = ambMap.get(email) || null;
      return {
        id: String(u._id),
        email: u.email,
        name: u.name,
        provider: u.provider,
        profileDone: Boolean(u.profileDone),
        college: u.college || '',
        roll: u.roll || '',
        dept: u.dept || '',
        year: u.year || '',
        phone: u.phone || '',
        city: u.city || '',
        state: u.state || '',
        createdAt: u.createdAt?.toISOString() || '',
        updatedAt: u.updatedAt?.toISOString() || '',
        ambassador: amb,
        counts: {
          registrations: regCount.get(email) || 0,
          stays: stayCount.get(email) || 0,
          orders: orderCount.get(email) || 0,
          tickets: ticketCount.get(email) || 0,
          accommodationTickets: accCount.get(email) || 0,
        },
        totalPaid: ticketPaidSum.get(email) || 0,
      };
    });

    return NextResponse.json(
      { ok: true, users: data },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[Admin Users GET Error]', err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message || 'Could not load users.' },
      { status: 500 }
    );
  }
}
