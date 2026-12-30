import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin-auth';
import { LoginForm } from '@/components/LoginForm';

export default async function LoginPage() {
  const session = await getAdminSession();
  if (session) redirect('/');
  return <LoginForm />;
}
