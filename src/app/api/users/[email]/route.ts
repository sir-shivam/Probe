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
  Certificate,
} from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ email: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { email: rawEmail } = await context.params;
  const email = decodeURIComponent(rawEmail).trim().toLowerCase();

  try {
    await connectDB();

    const [user, ambassador, regs, stays, orders, tickets, accTickets, certs] = await Promise.all([
      User.findOne({ email }, { passwordHash: 0, resetTokenHash: 0, resetTokenExpiry: 0 }).lean(),
      CampusAmbassador.findOne({ userEmail: email }).lean(),
      Registration.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
      StayRequest.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
      Order.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
      KonfhubTicket.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
      AccommodationTicket.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
      Certificate.find({ userEmail: email }).lean(),
    ]);

    if (!user && !ambassador) {
      return NextResponse.json({ ok: false, error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json(
      {
        ok: true,
        user: user
          ? {
              id: String(user._id),
              email: user.email,
              name: user.name,
              provider: user.provider,
              profileDone: Boolean(user.profileDone),
              college: user.college || '',
              roll: user.roll || '',
              dept: user.dept || '',
              year: user.year || '',
              phone: user.phone || '',
              city: user.city || '',
              state: user.state || '',
              createdAt: user.createdAt?.toISOString() || '',
              updatedAt: user.updatedAt?.toISOString() || '',
            }
          : null,
        ambassador: ambassador
          ? {
              applicationId: ambassador.applicationId,
              name: ambassador.name,
              email: ambassador.userEmail,
              phone: ambassador.phone,
              contact2: ambassador.contact2 || '',
              college: ambassador.college,
              city: ambassador.city,
              dept: ambassador.dept,
              year: ambassador.year,
              promotionIdea: ambassador.promotionIdea,
              status: ambassador.status,
              emailSent: Boolean(ambassador.emailSent),
              createdAt: ambassador.createdAt?.toISOString() || '',
            }
          : null,
        registrations: regs.map((r) => ({
          regId: r.regId,
          events: r.events || [],
          workshops: r.workshops || [],
          amount: r.amount,
          status: r.status,
          paid: Boolean(r.paid),
          createdAt: r.createdAt?.toISOString() || '',
        })),
        stays: stays.map((s) => ({
          stayId: s.stayId,
          hostel: s.hostel,
          arrival: s.arrival,
          days: s.days,
          gender: s.gender,
          amount: s.amount,
          status: s.status,
          paid: Boolean(s.paid),
          createdAt: s.createdAt?.toISOString() || '',
        })),
        orders: orders.map((o) => ({
          orderId: o.orderId,
          itemsSummary: o.itemsSummary,
          total: o.total,
          status: o.status,
          paid: Boolean(o.paid),
          createdAt: o.createdAt?.toISOString() || '',
        })),
        tickets: tickets.map((t) => ({
          bookingId: t.bookingId,
          ticketName: t.ticketName,
          ticketKind: t.ticketKind,
          items: t.items || [],
          amountPaid: t.amountPaid,
          currency: t.currency,
          checkedIn: Boolean(t.checkedIn),
          lastCheckInTime: t.lastCheckInTime || '',
          teamName: t.teamName || '',
          ticketUrl: t.ticketUrl || '',
          invoiceUrl: t.invoiceUrl || '',
          status: t.status,
          createdAt: t.createdAt?.toISOString() || '',
        })),
        accommodationTickets: accTickets.map((a) => ({
          bookingId: a.bookingId,
          ticketName: a.ticketName,
          days: a.days,
          amountPaid: a.amountPaid,
          currency: a.currency,
          checkedIn: Boolean(a.checkedIn),
          ticketUrl: a.ticketUrl || '',
          invoiceUrl: a.invoiceUrl || '',
          status: a.status,
          createdAt: a.createdAt?.toISOString() || '',
        })),
        certificates: certs.map((c) => ({
          item: c.item,
          type: c.type,
          released: Boolean(c.released),
          link: c.link || '',
        })),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[Admin User Detail GET Error]', err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message || 'Could not load user details.' },
      { status: 500 }
    );
  }
}
