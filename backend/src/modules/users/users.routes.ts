import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';
import { validate } from '../../middlewares/validate.middleware';
import {
  createUserSchema,
  updateUserProfileSchema,
  updateUserPasswordSchema,
} from './users.schema';
import {
  createUserController,
  listUsersController,
  getUserByIdController,
  updateUserProfileController,
  updateUserPasswordController,
  deleteUserController,
} from './users.controller';

const router = Router();

/**
 * Users routes
 * Admin-only user management
 */

// Create user
router.post(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validate(createUserSchema),
  createUserController
);

// List all users
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  listUsersController
);

// Get user by ID
router.get(
  '/:userId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getUserByIdController
);

// Update user profile (name, email, phone, address)
router.patch(
  '/:userId/profile',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validate(updateUserProfileSchema),
  updateUserProfileController
);

// Update user password
router.patch(
  '/:userId/password',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validate(updateUserPasswordSchema),
  updateUserPasswordController
);

// Soft delete user (isActive = false)
router.delete(
  '/:userId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  deleteUserController
);

export default router;
