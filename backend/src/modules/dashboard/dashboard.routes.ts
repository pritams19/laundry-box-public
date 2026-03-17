import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';
import { getDashboardStatsController } from './dashboard.controller';

/**
 * Dashboard Routes
 *
 * All routes are protected - requires authentication
 * Dashboard stats are available to Admin and Staff users
 */

const router = Router();

/**
 * GET /dashboard/stats
 * Get aggregated dashboard statistics
 */
router.get(
  '/stats',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.STAFF),
  getDashboardStatsController
);

export default router;
