import { Router } from 'express';
import {
  createService,
  listServices,
  getServiceById,
  updateService,
  deleteService,
} from './services.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';
import { validate } from '../../middlewares/validate.middleware';
import { createServiceSchema } from './services.schema';

const router = Router();

/**
 * Create service
 * ADMIN only
 */
router.post(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validate(createServiceSchema),
  createService
);

/**
 * List all services
 * ADMIN and STAFF
 */
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  listServices
);

/**
 * Get service by ID
 * ADMIN and STAFF
 */
router.get(
  '/:serviceId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getServiceById
);

/**
 * Update service
 * ADMIN only
 */
router.patch(
  '/:serviceId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  updateService
);

/**
 * Delete service (soft delete)
 * ADMIN only
 */
router.delete(
  '/:serviceId',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  deleteService
);

export default router;
