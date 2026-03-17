import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload, AuthenticatedUser } from '../modules/auth/auth.types';
import { createHash } from 'crypto';
import { isTokenRevoked } from '../modules/auth/auth.repo';

/**
 * Auth Middleware
 *
 * Responsibilities:
 * - Verify JWT access token
 * - Attach authenticated user to request
 * - Block unauthenticated requests
 * - Check token revocation (blacklist)
 *
 * Does NOT:
 * - Contain business logic
 * - Access database
 */

// Augment Express Request to include authenticated user
export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Authorization token missing or invalid',
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    const tokenHash = createHash('sha256').update(token).digest('hex');

    const revoked = await isTokenRevoked({ tokenHash });
    if (revoked) {
      res.status(401).json({
        success: false,
        message: 'Authentication token has been revoked',
      });
      return;
    }

    const decoded = jwt.verify(token, env.jwt.secret) as JwtPayload;

    // Attach minimal user context to request
    req.user = {
      id: decoded.sub,
      username: decoded.username,
      role: decoded.role,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }
}
