import type { Request, Response, NextFunction, RequestHandler } from 'express';

import { UnauthorizedError } from '@/shared/errors/AppError';
import { verifyAccessToken } from '@/shared/security/jwt';
import type { AuthUser } from '@/shared/types/auth';

export const authenticate: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing bearer token");
  }

  let user: AuthUser;
  try {
    const payload = verifyAccessToken(header.slice("Bearer ".length));
    user = { id: payload.sub, role: payload.role };
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }

  req.user = user;
  next();
};

/** Use inside controllers after `authenticate` has run. */
export function getAuthUser(req: Request): AuthUser {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}
