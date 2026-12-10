import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(request, { params }) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.id)) return new NextResponse(null, { status: 404 });
  try { const { rows } = await pool.query('SELECT content_type, data FROM blog_images WHERE id=$1', [params.id]); if (!rows.length) return new NextResponse(null, { status: 404 }); return new NextResponse(rows[0].data, { headers: { 'Content-Type': rows[0].content_type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } }); }
  catch { return new NextResponse(null, { status: 503 }); }
}
