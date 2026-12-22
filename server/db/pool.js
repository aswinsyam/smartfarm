import pg from 'pg';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pool = null;
let dbConnected = false;

export function getPool() {
  return pool;
}

export function isDatabaseConnected() {
  return dbConnected;
}

/**
 * Attempt to connect to PostgreSQL using DATABASE_URL and ensure tables exist.
 * Gracefully falls back to in-memory DEMO mode when DATABASE_URL is absent or unreachable.
 */
export async function initDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.log('[DB] DATABASE_URL not set — running API with in-memory demo store.');
    dbConnected = false;
    return false;
  }

  const useSsl =
    process.env.PGSSLMODE === 'require' ||
    (process.env.NODE_ENV === 'production' && !connectionString.includes('localhost'));

  try {
    pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 2500,
      ssl: useSsl ? { rejectUnauthorized: true } : false,
    });

    await pool.query('SELECT 1');

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = await fs.readFile(schemaPath, 'utf8');
    await pool.query(schemaSql);

    dbConnected = true;
    console.log('[DB] Connected to PostgreSQL and verified schema.');
    return true;
  } catch (err) {
    console.warn(`[DB] PostgreSQL unavailable (${err.message}). Falling back to in-memory demo store.`);
    dbConnected = false;
    if (pool) {
      await pool.end().catch(() => {});
      pool = null;
    }
    return false;
  }
}

export async function closeDatabase() {
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
    dbConnected = false;
  }
}
