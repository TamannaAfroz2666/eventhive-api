import { pool } from '../../config/db.ts';
import type { CreateUserInput, LoginUserRecord, PublicUser } from './auth.types.ts';

export async function findUserByEmail(
  email: string
): Promise<LoginUserRecord | undefined> {
  const result = await pool.query<LoginUserRecord>(
    `
      SELECT id, name, email, role, password
      FROM users
      WHERE email = $1
    `,
    [email]
  );

  return result.rows[0];
}

export async function createUser(
  input: CreateUserInput
): Promise<PublicUser> {
  const result = await pool.query<PublicUser>(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
    `,
    [
      input.name,
      input.email,
      input.password,
      input.role,
    ]
  );

  const user = result.rows[0];

  if (!user) {
    throw new Error('User insert returned no result');
  }

  return user;
}
