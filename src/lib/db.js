import pg from 'pg';
const g = globalThis;
export const pool = g.__pgPool || (g.__pgPool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
  keepAlive: true,
}));
export async function query(text, params) {
  try { return (await pool.query(text, params)).rows; }
  catch (e) { console.error('DB error:', e.message); return []; }
}
