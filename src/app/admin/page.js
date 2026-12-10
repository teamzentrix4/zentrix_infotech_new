import { sessionValid } from '@/lib/adminAuth';
import AdminPanel from '@/components/admin/AdminPanel';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';
export default function AdminPage() { if (sessionValid()) redirect('/admin/dashboard'); return <AdminPanel initiallyAuthenticated={false} />; }
