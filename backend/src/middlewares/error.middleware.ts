import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { ValidationError } from '../shared/errors/validation.errors';

/**
 * Centralized error handling middleware.
 *
 * Responsibilities:
 * - Catch all errors thrown in routes/controllers/services
 * - Return consistent error response structure
 * - Hide stack traces in production
 */
export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isProduction = env.nodeEnv === 'production';

  // Default error values
  let statusCode = 500;
  let message = 'Internal Server Error';

  /**
   * Handle known error shape
   * (all our domain errors expose `statusCode`)
   */
  if (err && typeof err === 'object') {
    if (err instanceof Error) {
      message = err.message;
    }

    if (
      'statusCode' in err &&
      typeof (err as any).statusCode === 'number'
    ) {
      statusCode = (err as any).statusCode;
    }
  }

  // Log full error internally (always)
  // eslint-disable-next-line no-console
  console.error('Error:', err);

  const response: Record<string, unknown> = {
    success: false,
    message,
  };

  // Include validation error details if present
  if (err instanceof ValidationError) {
    response.errors = err.errors;
  }

  // 🔒 Stack trace only in non‑production
  if (!isProduction && err instanceof Error) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
