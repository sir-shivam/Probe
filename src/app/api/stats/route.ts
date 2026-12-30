import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { connectDB, getDatabaseName } from '@/lib/mongodb';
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

    const [
      totalUsers,
      completedProfiles,
      ambassadorDocs,
      totalRegistrations,
      totalStays,
      totalOrders,
      konfhubTickets,
      accommodationTickets,
      recentUsers,
      topCollegesAgg,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ profileDone: true }),
      CampusAmbassador.find().sort({ createdAt: -1 }).lean(),
      Registration.countDocuments(),
      StayRequest.countDocuments(),
      Order.countDocuments(),
      KonfhubTicket.find({ status: 'Active' }, { amountPaid: 1, ticketKind: 1 }).lean(),
      AccommodationTicket.find({ status: 'Active' }, { amountPaid: 1 }).lean(),
      User.find({}, { passwordHash: 0, resetTokenHash: 0 })
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      CampusAmbassador.aggregate([
        { $group: { _id: { $trim: { input: '$college' } }, count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 6 },
      ]),
    ]);

    const statusCounts = {
      Confirmed: 0,
      'In Review': 0,
      Selected: 0,
      Rejected: 0,
    };
    let emailsSent = 0;
    for (const doc of ambassadorDocs) {
      if (doc.status in statusCounts) {
        statusCounts[doc.status as keyof typeof statusCounts] += 1;
      }
      if (doc.emailSent) emailsSent += 1;
    }

    const ticketRevenue =
      konfhubTickets.reduce((s, t) => s + Number(t.amountPaid || 0), 0) +
      accommodationTickets.reduce((s, t) => s + Number(t.amountPaid || 0), 0);

    return NextResponse.json(
      {
        ok: true,
        dbName: getDatabaseName(),
        checkedAt: new Date().toISOString(),
        stats: {
          totalUsers,
          completedProfiles,
          incompleteProfiles: Math.max(0, totalUsers - completedProfiles),
          totalAmbassadors: ambassadorDocs.length,
          ambassadorStatuses: statusCounts,
          ambassadorEmailsSent: emailsSent,
          totalRegistrations,
          totalStays,
          totalOrders,
          totalKonfhubTickets: konfhubTickets.length,
          totalAccommodationTickets: accommodationTickets.length,
          ticketRevenue,
        },
        topColleges: topCollegesAgg.map((c) => ({
          college: c._id || 'Unspecified',
          count: c.count,
        })),
        recentAmbassadors: ambassadorDocs.slice(0, 6).map((a) => ({
          id: String(a._id),
          applicationId: a.applicationId,
          name: a.name,
          email: a.userEmail,
          college: a.college,
          city: a.city,
          year: a.year,
          status: a.status,
          emailSent: Boolean(a.emailSent),
          createdAt: a.createdAt?.toISOString() || '',
        })),
        recentUsers: recentUsers.map((u) => ({
          id: String(u._id),
          name: u.name,
          email: u.email,
          college: u.college || '',
          provider: u.provider,
          profileDone: Boolean(u.profileDone),
          createdAt: u.createdAt?.toISOString() || '',
        })),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[Admin Stats Error]', err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message || 'Could not connect to MongoDB.' },
      { status: 500 }
    );
  }
}
