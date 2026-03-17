import bcrypt from 'bcrypt';

export class PasswordValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PasswordValidationError';
  }
}

const BCRYPT_SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;

/**
 * Validate password strength
 * Rules:
 * - min 10 characters
 * - at least 1 uppercase
 * - at least 1 lowercase
 * - at least 1 number
 * - at least 1 special character
 */
export function validatePassword(password: string): void {
  if (password.length < 10) {
    throw new PasswordValidationError('Password must be at least 10 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    throw new PasswordValidationError('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    throw new PasswordValidationError('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    throw new PasswordValidationError('Password must contain at least one number');
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    throw new PasswordValidationError('Password must contain at least one special character');
  }
}

/**
 * Hash a plaintext password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

/**
 * Compare plaintext password with stored hash
 */
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
