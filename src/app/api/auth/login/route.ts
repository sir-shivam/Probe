import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_COOKIE,
  SESSION_COOKIE_OPTIONS,
  createSessionToken,
  getAdminCredentials,
  verifyCredentials,
} from '@/lib/admin-auth';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid admin email.'),
  password: z.string().min(1, 'Enter your admin password.'),
});

export async function POST(req: Request) {
  const creds = getAdminCredentials();
  if (!creds) {
    return NextResponse.json(
      { ok: false, error: 'ADMIN_PASSWORD is not configured in .env.local.' },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
      { status: 400 }
    );
  }

  if (!verifyCredentials(parsed.data.email, parsed.data.password)) {
    return NextResponse.json({ ok: false, error: 'Invalid admin email or password.' }, { status: 401 });
  }

  const token = createSessionToken(parsed.data.email);
  const res = NextResponse.json({ ok: true, email: parsed.data.email.toLowerCase() });
  res.cookies.set(ADMIN_COOKIE, token, SESSION_COOKIE_OPTIONS);
  return res;
}
