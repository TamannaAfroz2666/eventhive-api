import type { RequestHandler } from 'express';
import { z } from 'zod';

export  const signupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),

  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email')
    .toLowerCase(),

  password: z
    .string()
    .min(1, 'Password is required')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'Password must not exceed 72 UTF-8 bytes'
    ),

  role: z.enum(['attendee', 'organizer']).default('attendee'),
});

export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = signupSchema.pick({ email: true, password: true });

export const loginValidation: RequestHandler = (req, res, next): void => {
  res.locals.validationResult = loginSchema.safeParse(req.body);
  next();
};

export const signupValidation: RequestHandler = (
  req,
  res,
  next
): void => {
  res.locals.validationResult = signupSchema.safeParse(req.body);
  next();
};
