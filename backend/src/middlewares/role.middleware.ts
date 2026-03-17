import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../shared/enums/user-role.enum';
import { ForbiddenError } from '../shared/errors/forbidden.errors';

/**
 * Role-based authorization middleware
 * Usage: authorizeRoles(UserRole.ADMIN, UserRole.STAFF)
 */
export const authorizeRoles =
  (...allowedRoles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ForbiddenError());
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError());
    }

    return next();
};

