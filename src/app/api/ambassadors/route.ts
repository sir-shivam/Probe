import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { connectDB } from '@/lib/mongodb';
import { CampusAmbassador, User, KonfhubTicket, AccommodationTicket } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();

    const docs = await CampusAmbassador.find().sort({ createdAt: -1 }).lean();
    const emails = docs.map((d) => d.userEmail.toLowerCase());

    const [users, tickets, accTickets] = await Promise.all([
      User.find(
        { email: { $in: emails } },
        { passwordHash: 0, resetTokenHash: 0 }
      ).lean(),
      KonfhubTicket.find({ userEmail: { $in: emails }, status: 'Active' }, { userEmail: 1 }).lean(),
      AccommodationTicket.find({ userEmail: { $in: emails }, status: 'Active' }, { userEmail: 1 }).lean(),
    ]);

    const userMap = new Map(users.map((u) => [u.email.toLowerCase(), u]));
    const ticketCountMap = new Map<string, number>();
    for (const t of tickets) {
      const k = t.userEmail.toLowerCase();
      ticketCountMap.set(k, (ticketCountMap.get(k) || 0) + 1);
    }
    const accCountMap = new Map<string, number>();
    for (const t of accTickets) {
      const k = t.userEmail.toLowerCase();
      accCountMap.set(k, (accCountMap.get(k) || 0) + 1);
    }

    const ambassadors = docs.map((d) => {
      const email = d.userEmail.toLowerCase();
      const u = userMap.get(email);
      return {
        id: String(d._id),
        applicationId: d.applicationId,
        email: d.userEmail,
        name: d.name,
        phone: d.phone,
        contact2: d.contact2 || '',
        college: d.college,
        city: d.city,
        dept: d.dept,
        year: d.year,
        promotionIdea: d.promotionIdea,
        status: d.status,
        emailSent: Boolean(d.emailSent),
        createdAt: d.createdAt?.toISOString() || '',
        updatedAt: d.updatedAt?.toISOString() || '',
        userRoll: u?.roll || '',
        userProvider: u?.provider || 'unknown',
        userProfileDone: Boolean(u?.profileDone),
        ticketCount: ticketCountMap.get(email) || 0,
        accommodationCount: accCountMap.get(email) || 0,
      };
    });

    return NextResponse.json(
      { ok: true, ambassadors },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[Admin Ambassadors GET Error]', err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message || 'Could not load ambassador records.' },
      { status: 500 }
    );
  }
}
