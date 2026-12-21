import { redirect } from 'next/navigation';
import { sessionValid } from '@/lib/adminAuth';
import AdminPanel from '@/components/admin/AdminPanel';

export const dynamic = 'force-dynamic';
export default function DashboardPage({ searchParams }) {
  if (!sessionValid()) redirect('/admin');
  const allowed = ['Overview', 'Website content', 'Services', 'Products', 'Projects', 'Pages', 'Home and shared sections', 'Service banners', 'Site settings', 'SEO', 'Sitemap', 'Leads', 'Contacts', 'User Section'];
  return <AdminPanel initiallyAuthenticated initialSection={allowed.includes(searchParams?.section) ? searchParams.section : 'Overview'} />;
}
