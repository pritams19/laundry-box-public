import * as usersRepo from './users.repo';
import {
  CreateUserInput,
  UpdateUserProfileInput,
  UpdateUserPasswordInput,
  User,
} from './users.types';
import { hashPassword, validatePassword } from '../../utils/password';
import { recordAuditLog } from '../audit/audit.service';
import { UserNotFoundError, UserAlreadyExistsError } from '../../shared/errors/users.errors';
import { AuthenticatedUser } from '../auth/auth.types';

/**
 * Create a new user (ADMIN ONLY)
 */
export async function createUser(
  input: CreateUserInput,
  user: AuthenticatedUser
): Promise<User> {
  const existingUsers = await usersRepo.findAll();
  if (existingUsers.find(u => u.username === input.username)) {
    throw new UserAlreadyExistsError('Username already exists');
  }

  validatePassword(input.password);

  const passwordHash = await hashPassword(input.password);

  const userCreated = await usersRepo.create({
    ...input,
    passwordHash,
  });

  await recordAuditLog({
    entityType: 'user',
    entityId: userCreated.id,
    action: 'created',
    performedBy: user.id,
    performedByRole: user.role,
    beforeState: {},
    afterState: { ...userCreated },
  });

  return userCreated;
}

/**
 * Get all users (ADMIN ONLY)
 */
export async function listUsers(
  user: AuthenticatedUser
): Promise<User[]> {
  const users = await usersRepo.findAll();

  return users;
}

/**
 * Get user by id (ADMIN ONLY)
 */
export async function getUserById(
  userId: string
): Promise<User> {
  const userFound = await usersRepo.findById(userId);
  if (!userFound) {
    throw new UserNotFoundError();
  }

  return userFound;
}

/**
 * Update user profile (ADMIN ONLY)
 */
export async function updateUserProfile(
  userId: string,
  input: UpdateUserProfileInput,
  user: AuthenticatedUser
): Promise<User> {
  const existingUser = await usersRepo.findById(userId);
  if (!existingUser) {
    throw new UserNotFoundError();
  }

  const updatedUser = await usersRepo.updateProfile(userId, input);

  await recordAuditLog({
    entityType: 'user',
    entityId: userId,
    action: 'profile_updated',
    performedBy: user.id,
    performedByRole: user.role,
    beforeState: { ...existingUser },
    afterState: { ...updatedUser },
  });

  return updatedUser;
}

/**
 * Update user password (ADMIN ONLY)
 */
export async function updateUserPassword(
  userId: string,
  input: UpdateUserPasswordInput,
  user: AuthenticatedUser
): Promise<void> {
  const existingUser = await usersRepo.findById(userId);
  if (!existingUser) {
    throw new UserNotFoundError();
  }

  validatePassword(input.newPassword);

  const newPasswordHash = await hashPassword(input.newPassword);

  await usersRepo.updatePassword(userId, newPasswordHash);

  await recordAuditLog({
    entityType: 'user',
    entityId: userId,
    action: 'password_updated',
    performedBy: user.id,
    performedByRole: user.role,
    beforeState: {},
    afterState: {},
  });
}

/**
 * Delete user (ADMIN ONLY)
 */
export async function deleteUser(
  userId: string,
  user: AuthenticatedUser
): Promise<void> {
  const existingUser = await usersRepo.findById(userId);
  if (!existingUser) {
    throw new UserNotFoundError();
  }

  await usersRepo.softDelete(userId);

  await recordAuditLog({
    entityType: 'user',
    entityId: userId,
    action: 'deleted',
    performedBy: user.id,
    performedByRole: user.role,
    beforeState: { ...existingUser },
    afterState: { isActive: false },
  });
}
