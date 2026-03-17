import { Pool } from 'pg';
import { env } from './env';

/**
 * PostgreSQL connection pool for LaundryBox backend.
 *
 * Responsibilities:
 * - Create and manage DB connections
 * - Expose a shared Pool instance
 *
 * NOT responsible for:
 * - Running queries
 * - Transactions
 * - Business logic
 */
export const dbPool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  max: 10, // max number of connections in pool
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

/**
 * DB helper abstraction.
 *
 * Use:
 * - db.query(...) for single, independent queries
 * - db.getClient() for transactional workflows
 */
export const db = {
  query: (text: string, params?: any[]) => {
    return dbPool.query(text, params);
  },

  getClient: () => {
    return dbPool.connect();
  },
};

// Optional: basic connectivity check during startup
export async function checkDbConnection(): Promise<void> {
  const client = await dbPool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}