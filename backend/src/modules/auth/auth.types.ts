/**
 * Auth module – Type definitions
 *
 * This file contains ONLY types and interfaces.
 * No business logic, no imports from Express or DB.
 */

import { UserRole } from '../../shared/enums/user-role.enum';

// ---- Request DTOs ----

/**
 * Login request payload
 */
export interface LoginRequest {
  username: string;
  password: string;
}

// ---- Response DTOs ----

/**
 * Login response payload
 */
export interface LoginResponse {
  accessToken: string;
  user: AuthenticatedUser;
}

// ---- Core Auth Types ----

/**
 * Minimal user object embedded in JWT and request context
 */
export interface AuthenticatedUser {
  id: string;
  username: string;
  role: UserRole;
}

/**
 * JWT payload structure
 */
export interface JwtPayload {
  sub: string; // user id
  username: string;
  role: UserRole;
}

// ---- Repository Types ----

/**
 * User record fetched from database for authentication
 */
export interface AuthUserRecord {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
}
