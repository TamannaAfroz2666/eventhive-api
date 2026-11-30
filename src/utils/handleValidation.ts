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
  if (!paramsResult && !bodyResult) {
    next(new Error('Validation middleware is missing'));
    return;
  }

  const failure = paramsResult?.success === false ? paramsResult : bodyResult;

  if (failure?.success === false) {
    res.status(400).json({
      success: false,
      ...(res.locals.useErrorMessage === true ? { message: 'Validation Error' } : {}),
      errors: failure.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (paramsResult?.success) {
    res.locals.validatedParams = paramsResult.data;
  }
  if (bodyResult?.success) {
    req.body = bodyResult.data;
  }
  next();
};
