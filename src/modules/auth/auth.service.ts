

import bcrypt from 'bcrypt';
import type { SignupInput } from './auth.validation.ts';
import { createUser } from './auth.model.ts';
import { AppError } from '../../utils/appError.ts';
import { PublicUser } from './auth.types.ts';

export async function signupService(
  input: SignupInput
): Promise<PublicUser> {
  const hashedPassword = await bcrypt.hash(input.password, 10);

  try {
    return await createUser({
      ...input,
      password: hashedPassword,
    });
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505' &&
      'constraint' in error &&
      error.constraint === 'users_email_key'
    ) {
      throw new AppError(409, 'Email already registered');
    }

    throw error;
  }
}