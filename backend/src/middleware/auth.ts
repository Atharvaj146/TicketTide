import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors.js';
import type { User } from '../repositories/userRepository.js';
import type { AuthService } from '../services/authService.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: User;
  }
}

/** Requires a valid `Authorization: Bearer <jwt>` header and attaches the user to the request. */
export const requireAuth =
  (auth: AuthService): RequestHandler =>
  (req, _res, next) => {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();
    req.user = auth.authenticate(token);
    next();
  };

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw new ForbiddenError('Only administrators can perform this action.');
  next();
};

/** Returns the authenticated user; only call after `requireAuth`. */
export function currentUser(req: { user?: User }): User {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}
