import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

// All statements in a transaction use one connection. Local access is serialized
// so an awaited handler cannot accidentally join another SQLite transaction.
export async function openDatabase() {
  const context = new AsyncLocalStorage();
  const production = Boolean(process.env.DATABASE_URL);
  let pool;
  let sqlite;
  let queue = Promise.resolve();
  if (production) {
    const { default: pg } = await import('pg');
    const schema = process.env.DATABASE_SCHEMA;
    if (schema && !/^nexora_test_[a-f0-9]+$/.test(schema)) throw new Error('Invalid isolated test schema.');
    const url = new URL(process.env.DATABASE_URL);
    if (url.searchParams.get('sslmode') === 'require') url.searchParams.set('sslmode', 'verify-full');
    pool = new pg.Pool({ connectionString: url.toString(), max: 3, connectionTimeoutMillis: 15000, idleTimeoutMillis: 10000, allowExitOnIdle: true, ...(schema ? { options: '-c search_path=' + schema } : {}) });
    pool.on('error', () => console.error('Database connection interrupted.'));
  } else {
    if (process.env.VERCEL) throw new Error('Production requires DATABASE_URL; ephemeral SQLite is disabled.');
    const { DatabaseSync } = await import('node:sqlite');
    const filename = path.resolve(process.env.DATABASE_PATH || './data/nexora.sqlite');
    mkdirSync(path.dirname(filename), { recursive: true });
    sqlite = new DatabaseSync(filename);
    sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  }

  function serialize(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  }
  function postgresSQL(sql) {
    let index = 0;
    let result = sql.replace(/\?/g, () => '$' + ++index);
    if (/INSERT OR IGNORE/i.test(result)) result = result.replace(/INSERT OR IGNORE/i, 'INSERT') + ' ON CONFLICT DO NOTHING';
    result = result.replace(/json_extract\(data,'\$\.date'\)/g, "(data::jsonb->>'date')");
    return result;
  }
  async function execute(sql, values, mode) {
    if (production) {
      const result = await (context.getStore() || pool).query(postgresSQL(sql), values);
      return mode === 'get' ? result.rows[0] : mode === 'all' ? result.rows : { changes: result.rowCount };
    }
    const operation = () => sqlite.prepare(sql)[mode](...values);
    return context.getStore() ? operation() : serialize(operation);
  }
  return {
    production,
    prepare(sql) {
      return Object.fromEntries(['get', 'all', 'run'].map(mode => [mode, (...values) => execute(sql, values, mode)]));
    },
    async exec(sql) {
      if (production) {
        const cleaned = sql.replace(/PRAGMA[^;]+;/g, '');
        if (cleaned.trim()) await (context.getStore() || pool).query(cleaned);
      } else if (context.getStore()) sqlite.exec(sql);
      else await serialize(() => sqlite.exec(sql));
    },
    async transaction(operation) {
      if (context.getStore()) return operation();
      if (production) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const result = await context.run(client, operation);
          await client.query('COMMIT');
          return result;
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        } finally { client.release(); }
      }
      return serialize(async () => {
        sqlite.exec('BEGIN IMMEDIATE');
        try {
          const result = await context.run(sqlite, operation);
          sqlite.exec('COMMIT');
          return result;
        } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
      });
    },
    async lockUser(id) {
      if (production) await execute('SELECT id FROM users WHERE id=? FOR UPDATE', [id], 'get');
    },
  };
}
