import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';

import { ValidationError } from '../shared/errors/validation.errors';

/**
 * Generic request validation middleware using Zod
 * Validates req.body / req.params / req.query
 */
export const validate =
  (
    schema: ZodType<any, any, any>,
    property: 'body' | 'params' | 'query' = 'body'
  ) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[property]);

      // Replace request property with parsed & sanitized data
      (req as any)[property] = parsed;

      next();
    } catch (error: unknown) {
      if (error instanceof ZodError) {
        const formattedErrors = error.issues.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        return next(
          new ValidationError(
            'Validation failed',
            formattedErrors
          )
        );
      }

      next(error);
    }
};
