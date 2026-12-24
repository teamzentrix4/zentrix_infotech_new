import { NextResponse } from 'next/server';
import { currentAdminUser, hasPermission } from '@/lib/adminAuth';
import { pool } from '@/lib/db';

export const dynamic = 'force-dynamic';
export async function GET() {
  const user = await currentAdminUser();
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!hasPermission(user, 'cities')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  try {
    const { rows } = await pool.query(`SELECT c.id AS city_id,c.name,c.slug,c.visible,h.id,h.status,h.data,h.updated_at
      FROM city_cards c LEFT JOIN city_hub_pages h ON h.city_slug=c.slug ORDER BY lower(c.name)`);
    return NextResponse.json({ hubs: rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('City hub list error', error.code || error.message);
    return NextResponse.json({ error: 'Unable to load city hub pages. Run the cities database setup first.' }, { status: 503 });
  }
}
