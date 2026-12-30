import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin-auth';
import { AdminShell } from '@/components/AdminShell';
import { OverviewClient } from '@/components/OverviewClient';

export default async function DashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect('/login');

  return (
    <AdminShell adminEmail={session.email}>
      <OverviewClient />
    </AdminShell>
  );
}
