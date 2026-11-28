import type { z } from 'zod';
import { signupSchema } from './auth.validation';

export type UserRole = 'attendee' | 'organizer';

export type SignupInput = z.infer<typeof signupSchema>;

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