import { Request, Response, NextFunction } from 'express';
import { verifyToken, COOKIE_NAME, TokenPayload } from '../utils/token';
import { AppError } from '../utils/AppError';
import { Role } from '../modules/users/user.model';

// Teach TypeScript that requests can carry the logged-in user
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

// Is the person logged in?
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    return next(new AppError('Please log in to continue', 401));
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    // Token was faked, tampered with, or expired
    next(new AppError('Your session has expired, please log in again', 401));
  }
}

// Does the person have the right role?
export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to do this', 403));
    }
    next();
  };

  // Attach the user if logged in, but don't block guests
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      req.user = verifyToken(token);
    } catch {
      // invalid or expired token: just continue as a guest
    }
  }
  next();
}