import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { currentAdminUser, hasPermission, recordAdminActivity, sameOrigin } from '@/lib/adminAuth';

import { leadsList } from '@/lib/listModules';
import { listHeaders } from '@/lib/listQuery';
export const dynamic = 'force-dynamic';
const statuses = ['new', 'contacted', 'closed'];
export async function GET(request) {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'leads')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  try { const {items,pagination}=await leadsList(new URL(request.url).searchParams); return NextResponse.json({leads:items,pagination},{headers:listHeaders}); }
  catch(e){return NextResponse.json({error:e.status===400?e.message:'Could not load enquiries.'},{status:e.status||503});}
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
