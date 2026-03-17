import { db } from '../../config/db';
import {
  User,
  UserDB,
  CreateUserInput,
  UpdateUserProfileInput,
} from './users.types';

/**
 * Maps raw DB row to safe User domain object
 */
const mapUserDBToUser = (row: UserDB): User => ({
  id: row.id,
  username: row.username,
  name: row.name,
  role: row.role,
  isActive: row.is_active,
  email: row.email,
  phoneNumber: row.phone_number,
  address: row.address,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

/**
 * Find user by ID
 */
export async function findById(id: string): Promise<User | null> {
  const result = await db.query(
    `SELECT * FROM users WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;
  return mapUserDBToUser(result.rows[0]);
}

/**
 * Get all users (admin view)
 * - Excludes password hash
 */
export async function findAll(): Promise<User[]> {
  const result = await db.query(
    `
    SELECT *
    FROM users
    ORDER BY created_at DESC
    `
  );

  return result.rows.map(mapUserDBToUser);
}

/**
 * Create a new user (admin-only flow)
 */
export async function create(
  input: CreateUserInput & { passwordHash: string }
): Promise<User> {
  const result = await db.query(
    `
    INSERT INTO users (
      id,
      username,
      name,
      password_hash,
      role,
      email,
      phone_number,
      address,
      is_active
    ) VALUES (
      gen_random_uuid(),
      $1, $2, $3, $4, $5, $6, $7, true
    )
    RETURNING *
    `,
    [
      input.username,
      input.name,
      input.passwordHash,
      input.role,
      input.email ?? null,
      input.phoneNumber ?? null,
      input.address ?? null,
    ]
  );

  return mapUserDBToUser(result.rows[0]);
}

/**
 * Update user profile fields (non-sensitive)
 */
export async function updateProfile(
  userId: string,
  updates: UpdateUserProfileInput
): Promise<User> {
  const result = await db.query(
    `
    UPDATE users
    SET
      name = COALESCE($2, name),
      email = COALESCE($3, email),
      phone_number = COALESCE($4, phone_number),
      address = COALESCE($5, address),
      is_active = COALESCE($6, is_active),
      updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [
      userId,
      updates.name ?? null,
      updates.email ?? null,
      updates.phoneNumber ?? null,
      updates.address ?? null,
      updates.isActive ?? null,
    ]
  );

  return mapUserDBToUser(result.rows[0]);
}

/**
 * Update password hash (password logic lives in service)
 */
export async function updatePassword(userId: string, passwordHash: string): Promise<void> {
  await db.query(
    `
    UPDATE users
    SET password_hash = $2,
        updated_at = NOW()
    WHERE id = $1
    `,
    [userId, passwordHash]
  );
}

/**
 * Soft delete a user by setting is_active to false (admin-only flow)
 */
export async function softDelete(userId: string): Promise<void> {
  await db.query(
    `
    UPDATE users
    SET is_active = false,
        updated_at = NOW()
    WHERE id = $1
    `,
    [userId]
  );
}
