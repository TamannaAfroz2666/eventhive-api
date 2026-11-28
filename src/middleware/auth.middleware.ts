import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';
import { AppError } from '../utils/appError.ts';

type UserRole = 'attendee' | 'organizer';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authorization = req.get('authorization')?.trim();

  const token = authorization?.match(
    /^(?:Bearer\s+)?(\S+)$/i
  )?.[1];

  if (!token) {
    next(new AppError(401, 'Authentication required'));
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret, {
      algorithms: ['HS256'],
    });

    if (
      typeof payload === 'string' ||
      typeof payload.id !== 'string' ||
      !payload.id.trim() ||
      (payload.role !== 'attendee' && payload.role !== 'organizer')
    ) {
      next(new AppError(401, 'Invalid authentication token'));
      return;
    }

    req.user = {
      id: payload.id,
      role: payload.role,
    };
  } catch {
    next(new AppError(401, 'Invalid or expired authentication token'));
    return;
  }

  next();
}

export function requireRole(
  ...allowedRoles: UserRole[]
): (req: Request, res: Response, next: NextFunction) => void {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, 'Permission denied'));
      return;
    }

    next();
  };
}