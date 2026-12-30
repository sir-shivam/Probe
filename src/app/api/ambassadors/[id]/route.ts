import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { connectDB } from '@/lib/mongodb';
import { CampusAmbassador } from '@/models';

const updateSchema = z.object({
  status: z.enum(['Confirmed', 'In Review', 'Selected', 'Rejected']),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid status value.' }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await CampusAmbassador.findOneAndUpdate(
      { applicationId: id },
      { $set: { status: parsed.data.status } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Ambassador application not found.' }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      ambassador: {
        applicationId: updated.applicationId,
        status: updated.status,
      },
    });
  } catch (err) {
    console.error('[Admin Ambassador PATCH Error]', err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message || 'Could not update status.' },
      { status: 500 }
    );
  }
}
