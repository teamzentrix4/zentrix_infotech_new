import { randomBytes, scryptSync } from 'node:crypto';
import { createInterface } from 'node:readline';

const terminal = createInterface({ input: process.stdin, output: process.stdout });
terminal.question('Enter a strong admin password (at least 12 characters): ', password => {
  if (password.length < 12 || password.length > 256) { console.error('Password must be 12–256 characters.'); terminal.close(); process.exitCode = 1; return; }
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  console.log('\nAdd these values to your .env file and deployment environment:\n');
  console.log(`ADMIN_PASSWORD_HASH=${salt}:${hash}`);
  console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString('hex')}`);
  console.log('\nKeep both values private. Changing the session secret signs out existing sessions.');
  terminal.close();
});
