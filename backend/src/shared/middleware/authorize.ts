import type { RequestHandler } from 'express';

import { ForbiddenError, UnauthorizedError } from '@/shared/errors/AppError';
import type { UserRole } from '@/shared/types/auth';

/** Role gate. Must run after `authenticate`. */
export const authorize =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (!roles.includes(req.user.role)) throw new ForbiddenError('Insufficient permissions');
    next();
  };
