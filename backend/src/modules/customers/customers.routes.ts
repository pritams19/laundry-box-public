import { Router } from 'express';
import {
  createCustomerController,
  getCustomerByIdController,
  listCustomersController,
  updateCustomerController,
} from './customers.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';
import { validate } from '../../middlewares/validate.middleware';
import { createCustomerSchema, updateCustomerSchema } from './customers.schema';

const router = Router();

/**
 * Create a new customer
 */
router.post(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  validate(createCustomerSchema),
  createCustomerController
);

/**
 * List customers
 */
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  listCustomersController
);

/**
 * Get customer by ID
 */
router.get(
  '/:customerId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getCustomerByIdController
);

/**
 * Update customer by ID
 */
router.patch(
  '/:customerId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  validate(updateCustomerSchema),
  updateCustomerController
);

export default router;
