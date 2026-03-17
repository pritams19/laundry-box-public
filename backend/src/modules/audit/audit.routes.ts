import { Router } from 'express';
import { listAuditLogsController } from './audit.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { UserRole } from '../../shared/enums/user-role.enum';

const router = Router();

/**
 * GET /audit-logs
 * Admin-only access to audit logs (paginated)
 */
router.get(
  '/',
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  listAuditLogsController
);

export default router;
