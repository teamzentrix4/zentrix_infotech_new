import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { pool } from '@/lib/db';
import { currentAdminUser, hashPassword, hasPermission, sameOrigin } from '@/lib/adminAuth';

import { employeesList } from '@/lib/listModules';
import { listHeaders } from '@/lib/listQuery';
export const dynamic = 'force-dynamic';
const permissions = ['seo', 'blog', 'cities', 'leads', 'sitemap'];
const cleanPermissions = value => [...new Set((Array.isArray(value) ? value : []).filter(item => permissions.includes(item)))];
const authorised = async () => {
  const user = await currentAdminUser();
  return hasPermission(user, 'employees') ? user : null;
};

export async function GET(request) {
  if (!await authorised()) return NextResponse.json({ error: 'You do not have permission to manage employees.' }, { status: 403 });
  try { const {items,pagination}=await employeesList(new URL(request.url).searchParams); return NextResponse.json({employees:items,pagination,availablePermissions:permissions},{headers:listHeaders}); }
  catch(e){return NextResponse.json({error:e.status===400?e.message:'Could not load employees.'},{status:e.status||503});}
}

export async function POST(request) {
  if (!await authorised()) return NextResponse.json({ error: 'You do not have permission to manage employees.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const phone = String(body.phone || '').trim().slice(0, 30);
  const designation = String(body.designation || '').trim().slice(0, 100);
  const department = String(body.department || '').trim().slice(0, 100);
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !phone || password.length < 10 || password.length > 256) return NextResponse.json({ error: 'Name, email, phone number, and a password of at least 10 characters are required.' }, { status: 400 });
  try {
    const { rows } = await pool.query('INSERT INTO admin_users (id,name,email,password_hash,phone,designation,department,permissions) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,name,email,phone,designation,department,permissions,is_active,created_at,updated_at', [randomUUID(), name, email, hashPassword(password), phone, designation, department, cleanPermissions(body.permissions)]);
    return NextResponse.json({ employee: rows[0] }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error.code === '23505' ? 'An employee with this email already exists.' : 'Could not create employee.' }, { status: 400 }); }
}

export async function PATCH(request) {
  if (!await authorised()) return NextResponse.json({ error: 'You do not have permission to manage employees.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  if (!/^[a-f0-9-]{36}$/i.test(String(body.id || ''))) return NextResponse.json({ error: 'Invalid employee.' }, { status: 400 });
  const fields = [], values = [];
  if (Array.isArray(body.permissions)) { values.push(cleanPermissions(body.permissions)); fields.push(`permissions=$${values.length}`); }
  if (typeof body.is_active === 'boolean') { values.push(body.is_active); fields.push(`is_active=$${values.length}`); }
  if (typeof body.password === 'string' && body.password) { if (body.password.length < 10 || body.password.length > 256) return NextResponse.json({ error: 'Password must be at least 10 characters.' }, { status: 400 }); values.push(hashPassword(body.password)); fields.push(`password_hash=$${values.length}`); }
  if (typeof body.name === 'string' && body.name.trim()) { values.push(body.name.trim().slice(0, 120)); fields.push(`name=$${values.length}`); }
  if (typeof body.email === 'string' && /^\S+@\S+\.\S+$/.test(body.email.trim())) { values.push(body.email.trim().toLowerCase()); fields.push(`email=$${values.length}`); }
  for (const key of ['phone', 'designation', 'department']) if (typeof body[key] === 'string') { values.push(body[key].trim().slice(0, key === 'phone' ? 30 : 100)); fields.push(`${key}=$${values.length}`); }
  if (!fields.length) return NextResponse.json({ error: 'No changes supplied.' }, { status: 400 });
  values.push(body.id);
  try { const { rows } = await pool.query(`UPDATE admin_users SET ${fields.join(', ')}, updated_at=now() WHERE id=$${values.length} RETURNING id,name,email,phone,designation,department,permissions,is_active,created_at,updated_at`, values); if (!rows[0]) return NextResponse.json({ error: 'Employee not found.' }, { status: 404 }); return NextResponse.json({ employee: rows[0] }); }
  catch { return NextResponse.json({ error: 'Could not update employee.' }, { status: 503 }); }
}
