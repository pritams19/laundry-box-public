import { Router } from 'express';
import { loginController, logoutController } from './auth.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

/**
 * Auth Routes
 *
 * Responsibilities:
 * - Define authentication-related HTTP routes
 * - Attach controllers to routes
 *
 * Does NOT:
 * - Contain business logic
 * - Perform validation
 */

const router = Router();

// POST /auth/login
router.post('/login', loginController);

// POST /auth/logout
router.post('/logout', authMiddleware, logoutController);

export default router;
