import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { currentAdminUser, hasPermission, recordAdminActivity, sameOrigin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';
const statuses = ['new', 'contacted', 'closed'];
export async function GET() {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'leads')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  try {
    const { rows } = await pool.query("SELECT l.id, l.name, l.email, l.phone, l.service, l.message, l.source, l.seo_page_id, l.seo_page_title, l.seo_page_slug, l.seo_page_url, l.created_at, COALESCE(s.status, 'new') AS status FROM leads l LEFT JOIN lead_status s ON s.lead_id = l.id ORDER BY l.created_at DESC LIMIT 500");
    return NextResponse.json({ leads: rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Admin leads error:', error.message);
    return NextResponse.json({ error: 'Could not load enquiries. Check the database setup.' }, { status: 503 });
  }
}
export async function PATCH(request) {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'leads')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  if (!Number.isSafeInteger(body.id) || body.id < 1 || !statuses.includes(body.status)) return NextResponse.json({ error: 'Invalid enquiry or status.' }, { status: 400 });
  try {
    const result = await pool.query('INSERT INTO lead_status (lead_id, status) SELECT id, $2 FROM leads WHERE id = $1 ON CONFLICT (lead_id) DO UPDATE SET status = EXCLUDED.status RETURNING lead_id', [body.id, body.status]);
    if (!result.rowCount) return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    await recordAdminActivity(user, 'lead_status_changed', 'lead', String(body.id), { status: body.status });
    return NextResponse.json({ ok: true });
  } catch (error) { console.error('Admin update error:', error.message); return NextResponse.json({ error: 'Could not update enquiry.' }, { status: 503 }); }
}
