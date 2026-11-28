import type { RequestHandler } from 'express';
import type { ZodSafeParseResult } from 'zod';

export const handleValidation: RequestHandler = (
  req,
  res,
  next
): void => {
  const paramsResult = res.locals.paramsValidationResult as
    | ZodSafeParseResult<unknown>
    | undefined;
  const bodyResult = res.locals.validationResult as
    | ZodSafeParseResult<unknown>
    | undefined;
  const result = paramsResult ?? bodyResult;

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

  if (paramsResult) {
    res.locals.validatedParams = result.data;
  } else {
    req.body = result.data;
  }
  next();
};
