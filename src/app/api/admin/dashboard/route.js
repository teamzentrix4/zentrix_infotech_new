import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { currentAdminUser } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!await currentAdminUser()) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const { rows } = await pool.query(`
      SELECT
        (SELECT count(*)::int FROM seo_pages) AS "seoPages",
        (SELECT count(*)::int FROM blog_posts) AS blogs,
        (SELECT count(*)::int FROM leads) AS leads,
        (SELECT count(*)::int FROM lead_status WHERE status = 'closed') AS "closedLeads"
    `);
    return NextResponse.json({ counts: rows[0] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Admin dashboard counts error:', error.message);
    return NextResponse.json({ error: 'Could not load dashboard totals.' }, { status: 503 });
  }
}
