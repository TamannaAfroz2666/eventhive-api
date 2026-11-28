
import type { Request, Response } from 'express';
import type { SignupInput } from './auth.validation.ts';
import type { LoginInput } from './auth.types.ts';
import { loginService, signupService } from './auth.service.ts';

export async function loginController(
  req: Request<Record<string, never>, unknown, LoginInput>,
  res: Response
): Promise<void> {
  const data = await loginService(req.body);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data,
  });
}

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
