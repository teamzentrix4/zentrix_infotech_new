import 'dotenv/config';
import fs from 'fs';
import pg from 'pg';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL.replace(/([?&]sslmode=)require(?=&|$)/, '$1verify-full') });
const files = process.argv.includes('--cities-only') ? ['cities'] : process.argv.includes('--list-indexes') ? ['list-indexes'] : ['schema', 'seed', 'cities', 'list-indexes'];
try {
  await client.connect();
  for (const file of files) await client.query(fs.readFileSync('db/' + file + '.sql', 'utf8'));
  console.log('Database setup complete:', files.join(', '));
} finally {
  await client.end();
}
