import { Request, Response, NextFunction } from 'express';
import { login, logout } from './auth.service';
import { LoginRequest } from './auth.types';

/**
 * Auth Controller
 *
 * Responsibilities:
 * - Handle HTTP request/response for auth endpoints
 * - Validate minimal request shape
 * - Delegate business logic to auth service
 *
 * Does NOT:
 * - Contain business logic
 * - Handle JWT or password logic directly
 */

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { username, password } = req.body as LoginRequest;

    // Basic validation (detailed validation can be added later)
    if (!username || !password) {
      res.status(400).json({
        success: false,
        message: 'Username and password are required',
      });
      return;
    }

    const result = await login({ username, password });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = (req as any).user;

    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];

    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Authorization token is required',
      });
      return;
    }

    await logout(token, user);

    res.status(200).json({
      success: true,
      data: null,
    });
  } catch (error) {
    next(error);
  }
}
