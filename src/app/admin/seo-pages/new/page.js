import { redirect } from 'next/navigation';
import { sessionValid } from '@/lib/adminAuth';
import AdminPanel from '@/components/admin/AdminPanel';
export const dynamic='force-dynamic';
export default function SeoNew(){if(!sessionValid())redirect('/admin');return <AdminPanel initiallyAuthenticated initialSection="SEO" seoNew/>;}
