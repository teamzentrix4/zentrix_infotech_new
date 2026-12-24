import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdminUser, hasPermission, recordAdminActivity, sameOrigin } from '@/lib/adminAuth';
import { pool } from '@/lib/db';
import { validateCityHub } from '@/lib/cityHubPages';

export const dynamic = 'force-dynamic';
const fail = (error, status = 400) => NextResponse.json({ error }, { status });
export async function GET(_request, { params }) {
  const user = await currentAdminUser();
  if (!user) return fail('Please sign in.', 401);
  if (!hasPermission(user, 'cities')) return fail('Permission denied.', 403);
  try {
    const { rows } = await pool.query(`SELECT h.id,h.city_slug AS slug,h.status,h.data,h.updated_at,c.name AS city_name
      FROM city_hub_pages h JOIN city_cards c ON c.slug=h.city_slug WHERE h.city_slug=$1`, [params.slug]);
    if (!rows[0]) return fail('City hub page not found.', 404);
    return NextResponse.json({ page: rows[0] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('City hub read error', error.code || error.message);
    return fail('Unable to load city hub page.', 503);
  }
}

export async function PUT(request, { params }) {
  const user = await currentAdminUser();
  if (!user) return fail('Please sign in.', 401);
  if (!hasPermission(user, 'cities')) return fail('Permission denied.', 403);
  if (!sameOrigin(request)) return fail('Invalid request.', 403);
  try {
    const body = await request.json();
    const { slug, data } = validateCityHub({ ...body, slug: params.slug });
    const status = body.status === 'published' ? 'published' : 'draft';
    const { rows } = await pool.query(`INSERT INTO city_hub_pages(city_slug,status,data,updated_by)
      SELECT c.slug,$2,$3,$4 FROM city_cards c WHERE c.slug=$1
      ON CONFLICT(city_slug) DO UPDATE SET status=EXCLUDED.status,data=EXCLUDED.data,updated_at=now(),updated_by=EXCLUDED.updated_by
      RETURNING id,city_slug AS slug,status,data,updated_at`, [slug, status, data, user.role === 'owner' ? null : user.id]);
    if (!rows[0]) return fail('City not found. Add it in Manage Cities first.', 404);
    revalidatePath(`/cities/${slug}`);
    revalidatePath('/sitemap.xml');
    await recordAdminActivity(user, status === 'published' ? 'city_hub_published' : 'city_hub_saved', 'city_hub', String(rows[0].id), { slug, status });
    return NextResponse.json({ page: rows[0] });
  } catch (error) {
    if (error.code === '23503') return fail('City not found. Add it in Manage Cities first.', 404);
    if (error.code) {
      console.error('City hub save error', error.code);
      return fail('Unable to save city hub page.', 503);
    }
    if (error.message) return fail(error.message);
    console.error('City hub save error', error.code || error.message);
    return fail('Unable to save city hub page.', 503);
  }
}
