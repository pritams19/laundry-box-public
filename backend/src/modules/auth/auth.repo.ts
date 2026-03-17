import { dbPool } from '../../config/db';
import { AuthUserRecord } from './auth.types';
import { DbExecutor } from '../../types/db.types';

/**
 * Auth Repository
 *
 * Responsibilities:
 * - Fetch user record from database for authentication
 * - Return minimal data required for auth flow
 *
 * Does NOT:
 * - Validate password
 * - Generate tokens
 * - Contain business logic
 */
export async function findUserByUsername(
  username: string
): Promise<AuthUserRecord | null> {
  const query = `
    SELECT
      id,
      username,
      password_hash AS "passwordHash",
      role,
      is_active AS "isActive"
    FROM users
    WHERE username = $1
    LIMIT 1
  `;

  const result = await dbPool.query(query, [username]);

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0] as AuthUserRecord;
}

/**
 * Insert a revoked token hash (never store raw JWT)
 * Uses ON CONFLICT to be idempotent.
 */
export async function addRevokedToken(input: {
  tokenHash: string;
  expiresAt: Date;
  revokedBy: string;
  executor?: DbExecutor;
}): Promise<void> {
  const exec = input.executor ?? dbPool;

  const query = `
    INSERT INTO revoked_tokens (token_hash, expires_at, revoked_by)
    VALUES ($1, $2, $3)
    ON CONFLICT (token_hash) DO NOTHING
  `;

  await exec.query(query, [input.tokenHash, input.expiresAt, input.revokedBy]);
}

/**
 * Check whether a token hash is revoked
 */
export async function isTokenRevoked(input: {
  tokenHash: string;
  executor?: DbExecutor;
}): Promise<boolean> {
  const exec = input.executor ?? dbPool;

  const query = `
    SELECT 1
    FROM revoked_tokens
    WHERE token_hash = $1
    LIMIT 1
  `;

  const result = await exec.query(query, [input.tokenHash]);
  return result.rowCount > 0;
}
