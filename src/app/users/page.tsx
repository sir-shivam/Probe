import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin-auth';
import { AdminShell } from '@/components/AdminShell';
import { UsersClient } from '@/components/UsersClient';

export default async function UsersPage() {
  const session = await getAdminSession();
  if (!session) redirect('/login');

  return (
    <AdminShell adminEmail={session.email}>
      <UsersClient />
    </AdminShell>
  );
}
