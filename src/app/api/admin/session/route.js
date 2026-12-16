import { NextResponse } from 'next/server';
import { scryptSync, timingSafeEqual } from 'crypto';
import { pool } from '@/lib/db';
import { createSession, currentAdminUser, isConfigured, sameOrigin, setSession, verifyLoginId, verifyPassword } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';
export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  if (!isConfigured()) return NextResponse.json({ error: 'Admin login is not configured. See the setup instructions.' }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query("INSERT INTO admin_login_guard (id, attempts, locked_until) VALUES (1, 0, NULL) ON CONFLICT (id) DO NOTHING");
    const { rows } = await client.query('SELECT attempts, locked_until FROM admin_login_guard WHERE id = 1 FOR UPDATE');
    const guard = rows[0];
    if (guard.locked_until && new Date(guard.locked_until).getTime() > Date.now()) {
      await client.query('COMMIT');
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }
    const loginId = String(body.email || body.loginId || '').trim().toLowerCase();
    let userId = 'owner';
    let valid = verifyLoginId(loginId) && verifyPassword(body.password);
    if (!valid) {
      const employee = await client.query('SELECT id, password_hash FROM admin_users WHERE email = $1 AND is_active = true', [loginId]);
      if (employee.rows[0]) {
        const [salt, hash] = employee.rows[0].password_hash.split(':');
        if (salt && /^[a-f0-9]{128}$/i.test(hash || '')) {
          const actual = scryptSync(body.password || '', salt, 64);
          valid = timingSafeEqual(actual, Buffer.from(hash, 'hex'));
          if (valid) userId = employee.rows[0].id;
        }
      }
    }
    if (!valid) {
      const attempts = guard.locked_until ? 1 : guard.attempts + 1;
      await client.query("UPDATE admin_login_guard SET attempts = $1, locked_until = CASE WHEN $1 >= 5 THEN now() + interval '15 minutes' ELSE NULL END WHERE id = 1", [attempts]);
      await client.query('COMMIT');
      return NextResponse.json({ error: 'Incorrect login ID or password.' }, { status: 401 });
    }
    await client.query('UPDATE admin_login_guard SET attempts = 0, locked_until = NULL WHERE id = 1');
    if (userId !== 'owner') {
      await client.query('UPDATE admin_users SET last_login = now() WHERE id = $1', [userId]);
      await client.query("INSERT INTO admin_activity (employee_id,action,resource_type) VALUES ($1,'login','session')", [userId]);
    }
    await client.query('COMMIT');
    const response = NextResponse.json({ ok: true });
    const duration = body.remember === true ? 30 * 24 * 60 * 60 : undefined;
    setSession(response, createSession(duration, userId), duration);
    return response;
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('Admin login error:', error.message);
    return NextResponse.json({ error: 'Admin database is unavailable. Run database setup.' }, { status: 503 });
  } finally { client?.release(); }
}

export async function DELETE(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const session = await currentAdminUser();
  if (session?.role === 'employee') {
    await pool.query('UPDATE admin_users SET last_logout = now() WHERE id = $1', [session.id]).catch(() => {});
    await pool.query("INSERT INTO admin_activity (employee_id,action,resource_type) VALUES ($1,'logout','session')", [session.id]).catch(() => {});
  }
  const response = NextResponse.json({ ok: true });
  setSession(response, '');
  return response;
}
