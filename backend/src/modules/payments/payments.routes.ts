import { Router } from 'express';
import {
  recordPaymentController,
  listPaymentsByOrderController,
  getPaymentsSummaryController,
} from './payments.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';
import { validate } from '../../middlewares/validate.middleware';
import { createPaymentSchema } from './payments.schema';

const router = Router();

/**
 * Record a payment for an order
 * POST /payments
 */
router.post(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  validate(createPaymentSchema),
  recordPaymentController
);

/**
 * List payments for a given order
 * GET /payments?orderId=uuid
 */
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  listPaymentsByOrderController
);

/**
 * Get payments summary with statistics
 * GET /payments/summary
 */
router.get(
  '/summary',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getPaymentsSummaryController
);

export default router;
