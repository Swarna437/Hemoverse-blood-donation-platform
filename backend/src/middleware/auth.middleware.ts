import type { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { ApiError } from '@/utils/ApiError';
import { verifyToken } from '@/utils/generateToken';
import { userRepository } from '@/repositories/user.repository';
import type { UserRole } from '@/types';

/**
 * Verifies the Bearer token on the Authorization header and attaches the
 * corresponding raw user row to req.user.
 */
export const protect = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : undefined;

  if (!token) {
    throw ApiError.unauthorized('Not authorized. No token provided.');
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw ApiError.unauthorized('Not authorized. Invalid or expired token.');
  }

  const user = await userRepository.findById(Number(decoded.id));
  if (!user) {
    throw ApiError.unauthorized('Not authorized. User no longer exists.');
  }
  if (user.status === 'Blocked') {
    throw ApiError.forbidden('This account has been blocked.');
  }

  req.user = user;
  next();
});

/** Restricts a route to one or more roles, e.g. requireRole('admin'). */
export const requireRole =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw ApiError.forbidden('You do not have permission to perform this action.');
    }
    next();
  };
