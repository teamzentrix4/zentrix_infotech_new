import { redirect } from 'next/navigation';
import { currentAdminUser, hasPermission } from '@/lib/adminAuth';
import AdminPanel from '@/components/admin/AdminPanel';

export const dynamic = 'force-dynamic';

export default async function AdminCitiesPage() {
  const user = await currentAdminUser();
  if (!user) redirect('/admin');
  if (!hasPermission(user, 'cities')) redirect('/admin/dashboard');
  return <AdminPanel initiallyAuthenticated initialSection="Manage Cities" />;
}
