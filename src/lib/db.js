import pg from 'pg';
const g = globalThis;
const configuredDatabaseUrl = process.env.DATABASE_URL || '';
// pg-connection-string v3 will change the meaning of these legacy aliases.
// Keep the current full certificate verification explicit for existing URLs.
const databaseUrl = configuredDatabaseUrl.replace(
  /([?&]sslmode=)(prefer|require|verify-ca)(?=(&|$))/i,
  '$1verify-full$3',
);
export const pool = g.__pgPool || (g.__pgPool = new pg.Pool({
  connectionString: databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
  keepAlive: true,
}));
export async function query(text, params) {
  try { return (await pool.query(text, params)).rows; }
  catch (e) { console.error('DB error:', e.message); return []; }
}
