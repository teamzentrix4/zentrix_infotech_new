import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const args = process.argv.slice(2);
const files = args.filter(arg => arg !== '--dry-run');
if (!files.length || files.some(file => !/\.(eml|mbox)$/i.test(file))) {
  throw new Error('Usage: npm run db:migrate-leads -- [--dry-run] <file.eml|file.mbox> [...]');
}

// Keep personal information in the pipe. Never log message contents or addresses.
const reader = fileURLToPath(new URL('./read-formsubmit.py', import.meta.url));
const parsed = spawnSync(process.platform === 'win32' ? 'python' : 'python3', [reader, ...files], {
  encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024
});
if (parsed.error) throw parsed.error;
if (parsed.status !== 0) throw new Error('Unable to read mail export. Check the paths and Python 3 installation.');
const { scanned, unreadable, leads } = JSON.parse(parsed.stdout);
console.log('Emails scanned:', scanned, 'matched leads:', leads.length, 'incomplete submissions:', unreadable);
if (!leads.length) throw new Error('No matching FormSubmit enquiries found. No changes made.');
if (args.includes('--dry-run')) process.exit(0);
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL.replace(/([?&]sslmode=)require(?=&|$)/, '$1verify-full') });
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('zentrix-formsubmit-import'))");
  const result = await client.query(`WITH incoming AS (
    SELECT DISTINCT * FROM jsonb_to_recordset($1::jsonb)
      AS imported(name text,email text,phone text,service text,message text,source text,created_at timestamptz)
  )
  INSERT INTO leads(name,email,phone,service,message,source,created_at)
  SELECT i.* FROM incoming i WHERE NOT EXISTS (
    SELECT 1 FROM leads l WHERE l.created_at=i.created_at AND l.source=i.source
      AND l.email=i.email AND l.name=i.name AND l.message=i.message
      AND l.phone IS NOT DISTINCT FROM i.phone AND l.service IS NOT DISTINCT FROM i.service
  )`, [JSON.stringify(leads)]);
  await client.query('COMMIT');
  console.log('Leads inserted:', result.rowCount, 'duplicates skipped:', leads.length - result.rowCount);
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Lead import failed. Check the database connection and leads table.', error.code || '');
  process.exitCode = 1;
} finally {
  await client.end();
}
