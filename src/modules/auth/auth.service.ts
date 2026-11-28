

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.ts';
import type { SignupInput } from './auth.validation.ts';
import { createUser, findUserByEmail } from './auth.model.ts';
import { AppError } from '../../utils/appError.ts';
import type { LoginInput, LoginResult, PublicUser } from './auth.types.ts';

export async function loginService(input: LoginInput): Promise<LoginResult> {
  const user = await findUserByEmail(input.email);

  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new AppError(401, 'Invalid email or password');
  }

  const { id, name, email, role } = user;
  const token = jwt.sign({ id, role }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });

  return { token, user: { id, name, email, role } };
}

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
