
import type { Request, Response } from 'express';
import type { SignupInput } from './auth.validation.ts';
import { signupService } from './auth.service.ts';

export async function signupController(
  req: Request<Record<string, never>, unknown, SignupInput>,
  res: Response
): Promise<void> {
  const user = await signupService(req.body);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: user,
  });
}