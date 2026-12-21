import { notFound, redirect } from 'next/navigation';
import { currentAdminUser, hasPermission } from '@/lib/adminAuth';
import { pool } from '@/lib/db';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEOPageRenderer from '@/components/seo/SEOPageRenderer';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'SEO Page Preview | Zentrix Infotech',
  robots: { index: false, follow: false },
};

export default async function SeoPagePreview({ params }) {
  const user = await currentAdminUser();
  if (!user) redirect('/admin');
  if (!hasPermission(user, 'seo')) redirect('/admin/dashboard');
  if (!/^[1-9]\d*$/.test(params.id)) notFound();

  let row = null;
  let related = [];
  try {
    const result = await pool.query('SELECT * FROM seo_pages WHERE id=$1', [params.id]);
    row = result.rows[0] || null;
    if (row?.data?.related?.length) {
      related = (await pool.query("SELECT slug,title FROM seo_pages WHERE status='published' AND slug=ANY($1::text[])", [row.data.related])).rows;
    }
  } catch {
    notFound();
  }
  if (!row) notFound();

  return <><Header/><SEOPageRenderer page={row} relatedPages={related}/><Footer/></>;
}
