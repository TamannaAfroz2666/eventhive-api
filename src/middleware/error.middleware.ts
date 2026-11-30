import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/appError.ts';

export function useErrorMessage(_req: Request, res: Response, next: NextFunction): void {
  res.locals.useErrorMessage = true;
  next();
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  const useMessage = res.locals.useErrorMessage === true;
  const messageKey = useMessage ? 'message' : 'error';

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      [messageKey]: useMessage ? 'Validation Error' : 'Validation failed',
      [useMessage ? 'errors' : 'details']: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      [messageKey]: error.message,
    });
    return;
  }

  console.error(error);

  res.status(500).json({
    success: false,
    [messageKey]: 'Internal server error',
  });
}

export function notFoundHandler(
  _req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(new AppError(404, 'Route not found'));
}
