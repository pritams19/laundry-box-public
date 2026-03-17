import { Router } from 'express';
import {
  createItem,
  listItems,
  getItemById,
  updateItem,
  deleteItem,
} from './items.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';

import { validate } from '../../middlewares/validate.middleware';
import { createItemSchema } from './items.schema';

const router = Router();

/**
 * Create item
 * ADMIN only
 */
router.post(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validate(createItemSchema),
  createItem
);

/**
 * List all items
 * ADMIN and STAFF
 */
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  listItems
);

/**
 * Get item by ID
 * ADMIN and STAFF
 */
router.get(
  '/:itemId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getItemById
);

/**
 * Update item
 * ADMIN only
 */
router.patch(
  '/:itemId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  updateItem
);

/**
 * Delete item (soft delete)
 * ADMIN only
 */
router.delete(
  '/:itemId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  deleteItem
);

export default router;
