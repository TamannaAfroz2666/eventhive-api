import type { z } from 'zod';
import type { loginSchema, signupSchema } from './auth.validation.ts';

export type UserRole = 'attendee' | 'organizer';

export type SignupInput = z.infer<typeof signupSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export type LoginUser = Pick<PublicUser, 'id' | 'name' | 'email' | 'role'>;

export interface LoginUserRecord extends LoginUser {
  password: string;
}

export interface LoginResult {
  token: string;
  user: LoginUser;
}
