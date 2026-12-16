import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { pool } from './db';

const COOKIE = 'zentrix_admin';
const MAX_AGE = 8 * 60 * 60;
const MAX_REMEMBER_AGE = 30 * 24 * 60 * 60;

export function isConfigured() {
  return Boolean(process.env.ADMIN_LOGIN_ID && process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_SESSION_SECRET?.length >= 32);
}

export function verifyLoginId(loginId) {
  if (typeof loginId !== 'string' || loginId.length > 256) return false;
  const actual = createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(loginId.trim().toLowerCase()).digest();
  const expected = createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(process.env.ADMIN_LOGIN_ID.trim().toLowerCase()).digest();
  return timingSafeEqual(actual, expected);
}

export function verifyPassword(password) {
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH || '').split(':');
  if (!salt || !/^[a-f0-9]{128}$/i.test(hash || '') || typeof password !== 'string' || password.length > 256) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function sign(value) { return createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(value).digest('hex'); }

export function createSession(duration = MAX_AGE, userId = 'owner') {
  const payload = `${Math.floor(Date.now() / 1000) + duration}.${userId}.${randomBytes(24).toString('hex')}`;
  return `${payload}.${sign(payload)}`;
}

function readSession() {
  if (!isConfigured()) return false;
  const parts = (cookies().get(COOKIE)?.value || '').split('.');
  if (parts.length !== 4 || !/^\d+$/.test(parts[0]) || !/^(owner|[a-f0-9-]{36})$/i.test(parts[1]) || !/^[a-f0-9]{48}$/.test(parts[2]) || !/^[a-f0-9]{64}$/.test(parts[3])) return false;
  const expiry = Number(parts[0]);
  if (expiry <= Date.now() / 1000 || expiry > Date.now() / 1000 + MAX_REMEMBER_AGE) return false;
  if (!timingSafeEqual(Buffer.from(parts[3], 'hex'), Buffer.from(sign(`${parts[0]}.${parts[1]}.${parts[2]}`), 'hex'))) return false;
  return { userId: parts[1] };
}

export function sessionValid() { return Boolean(readSession()); }

export async function currentAdminUser() {
  const session = readSession();
  if (!session) return null;
  if (session.userId === 'owner') return { id: 'owner', name: 'Administrator', email: process.env.ADMIN_LOGIN_ID, role: 'owner', permissions: ['*'] };
  try {
    const { rows } = await pool.query('SELECT id, name, email, permissions FROM admin_users WHERE id = $1 AND is_active = true', [session.userId]);
    if (!rows[0]) return null;
    return { ...rows[0], role: 'employee', permissions: rows[0].permissions || [] };
  } catch { return null; }
}

export function hasPermission(user, permission) {
  return Boolean(user && (user.role === 'owner' || user.permissions?.includes('*') || user.permissions?.includes(permission)));
}

export async function recordAdminActivity(user, action, resourceType = 'session', resourceId = null, details = {}) {
  if (!user || user.role === 'owner') return;
  try { await pool.query('INSERT INTO admin_activity (employee_id,action,resource_type,resource_id,details) VALUES ($1,$2,$3,$4,$5)', [user.id, action, resourceType, resourceId, details]); } catch { /* Activity reporting must not block the requested work. */ }
}

export function setSession(response, value, duration = MAX_AGE) {
  response.cookies.set(COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: value ? duration : 0 });
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}
