import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

export function validateRequest(schema: ZodType): RequestHandler {
  return (req, _res, next): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(result.error);
      return;
    }

    req.body = result.data;
    next();
  };
}