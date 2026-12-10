import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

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

function sign(value) { return createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(value).digest('hex'); }

export function createSession(duration = MAX_AGE) {
  const payload = `${Math.floor(Date.now() / 1000) + duration}.${randomBytes(24).toString('hex')}`;
  return `${payload}.${sign(payload)}`;
}

export function sessionValid() {
  if (!isConfigured()) return false;
  const parts = (cookies().get(COOKIE)?.value || '').split('.');
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) || !/^[a-f0-9]{48}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  const expiry = Number(parts[0]);
  if (expiry <= Date.now() / 1000 || expiry > Date.now() / 1000 + MAX_REMEMBER_AGE) return false;
  return timingSafeEqual(Buffer.from(parts[2], 'hex'), Buffer.from(sign(`${parts[0]}.${parts[1]}`), 'hex'));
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
