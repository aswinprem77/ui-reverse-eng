import { Pool } from 'pg';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error('Set DATABASE_URL_UNPOOLED or DATABASE_URL to run the isolated Postgres test.');
const pool = new Pool({ connectionString });
const schema = 'nexora_test_' + randomBytes(8).toString('hex');
try {
  await pool.query(`CREATE SCHEMA ${schema}`);
  const child = spawn(process.execPath, ['--test', 'tests/api.test.mjs'], {
    env: { ...process.env, DATABASE_URL: connectionString, DATABASE_SCHEMA: schema, VERCEL: '', NODE_ENV: 'test' },
    stdio: 'inherit',
  });
  process.exitCode = await new Promise(resolve => child.once('exit', resolve));
} finally {
  await pool.query(`DROP SCHEMA ${schema} CASCADE`);
  await pool.end();
}
