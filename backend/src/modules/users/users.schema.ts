import { z } from 'zod';
import { UserRole } from '../../shared/enums/user-role.enum';

/**
 * Schema for creating a new user (admin-only).
 * Used in POST /users
 */
export const createUserSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be at most 50 characters'),

  password: z
    .string()
    .min(10, 'Password must be at least 10 characters'),

  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be at most 100 characters'),

  role: z.enum(UserRole),

  email: z
    .email('Invalid email format')
    .optional(),

  phoneNumber: z
    .string()
    .min(10, 'Phone number is too short')
    .max(20, 'Phone number is too long')
    .optional(),

  address: z
    .string()
    .max(255, 'Address is too long')
    .optional(),
});

/**
 * Schema for updating user profile details (admin-only).
 * Used in PATCH /users/:userId
 */
export const updateUserProfileSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(100)
    .optional(),

  email: z
    .email('Invalid email format')
    .optional(),

  phoneNumber: z
    .string()
    .min(10)
    .max(20)
    .optional(),

  address: z
    .string()
    .max(255)
    .optional(),

  isActive: z.boolean().optional(),
});

/**
 * Schema for updating a user's password (admin-only).
 * Used in PATCH /users/:userId/password
 */
export const updateUserPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(10, 'Password must be at least 10 characters'),
});
