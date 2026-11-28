import type { RequestHandler } from 'express';
import type { ZodSafeParseResult } from 'zod';

export const handleValidation: RequestHandler = (
  req,
  res,
  next
): void => {
  const result = res.locals.validationResult as
    | ZodSafeParseResult<unknown>
    | undefined;

  if (!result) {
    next(new Error('Validation middleware is missing'));
    return;
  }

  if (!result.success) {
    res.status(400).json({
      success: false,
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  req.body = result.data;
  next();
};