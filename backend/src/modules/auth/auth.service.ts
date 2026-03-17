import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { findUserByUsername } from './auth.repo';
import { addRevokedToken } from './auth.repo';
import { recordAuditLog } from '../../modules/audit/audit.service';
import { createHash } from 'crypto';
import { comparePassword, validatePassword } from '../../utils/password';
import {
  LoginRequest,
  LoginResponse,
  JwtPayload,
  AuthenticatedUser,
} from './auth.types';
import { AuthError } from '../../shared/errors/auth.errors';

/**
 * Auth Service
 *
 * Responsibilities:
 * - Validate login credentials
 * - Verify user status
 * - Compare password hashes
 * - Issue JWT access token
 *
 * Does NOT:
 * - Handle HTTP concerns
 * - Access request/response objects
 */

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const { username, password } = payload;

  // Fetch user record
  const user = await findUserByUsername(username);

  if (!user) {
    throw new AuthError('Invalid username or password');
  }

  if (!user.isActive) {
    throw new AuthError('User account is inactive');
  }

  // Verify password
  try {
    validatePassword(password);
  } catch {
    throw new AuthError('Invalid username or password');
  }
  const passwordMatches = await comparePassword(
    password,
    user.passwordHash
  );
  if (!passwordMatches) {
    throw new AuthError('Invalid username or password');
  }

  // Prepare JWT payload
  const jwtPayload: JwtPayload = {
    sub: user.id,
    username: user.username,
    role: user.role,
  };

  // Issue access token
  const accessToken = jwt.sign(jwtPayload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn as any,
  });

  // Prepare response user object
  const authenticatedUser: AuthenticatedUser = {
    id: user.id,
    username: user.username,
    role: user.role,
  };

  // Record login audit log
  await recordAuditLog({
    entityType: 'auth',
    entityId: user.id,
    action: 'login',
    performedBy: user.id,
    performedByRole: user.role,
    beforeState: null,
    afterState: {
      username: user.username,
      role: user.role,
    },
  });

  return {
    accessToken,
    user: authenticatedUser,
  };
}

export async function logout(
  accessToken: string,
  user: AuthenticatedUser
): Promise<void> {
  let decoded: jwt.JwtPayload & JwtPayload;

  try {
    decoded = jwt.verify(accessToken, env.jwt.secret) as jwt.JwtPayload & JwtPayload;
  } catch {
    // Even if token is invalid/expired, we still treat logout as idempotent
    return;
  }

  const tokenHash = hashToken(accessToken);

  // Extract expiry from JWT (exp is in seconds)
  const expiresAt = decoded.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 60 * 60 * 1000);

  await addRevokedToken({
    tokenHash,
    expiresAt,
    revokedBy: user.id,
  });

  await recordAuditLog({
    entityType: 'auth',
    entityId: user.id,
    action: 'logout',
    performedBy: user.id,
    performedByRole: user.role,
    beforeState: null,
    afterState: {
      tokenHash,
      expiresAt: expiresAt.toISOString(),
    },
  });
}
