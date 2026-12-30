import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin-auth';
import { AdminShell } from '@/components/AdminShell';
import { AmbassadorsClient } from '@/components/AmbassadorsClient';

export default async function AmbassadorsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/login');

  return (
    <AdminShell adminEmail={session.email}>
      <AmbassadorsClient />
    </AdminShell>
  );
}
