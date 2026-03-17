import { Router } from 'express';
import {
  createOrderController,
  getOrderByIdController,
  updateOrderStatusController,
  listOrdersController,
  getOrderByOrderNumberController,
} from './orders.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';
import { validate } from '../../middlewares/validate.middleware';
import { createOrderSchema } from './orders.schema';

/**
 * Orders Routes
 *
 * Most routes are protected.
 * Both admin and staff are allowed to operate on orders.
 * Public route for invoice viewing by order number.
 */

const router = Router();

// PUBLIC: Get order by order number (for invoice sharing)
router.get('/public/:orderNumber', getOrderByOrderNumberController);

// Create new order
router.post(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  validate(createOrderSchema),
  createOrderController
);

// List orders with pagination & filters
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  listOrdersController
);

// Get order by ID
router.get(
  '/:orderId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getOrderByIdController
);

// Update order status
router.patch(
  '/:orderId/status',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  updateOrderStatusController
);

export default router;
