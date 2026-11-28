import type { z } from 'zod';
import type { PublicUser } from '../auth/auth.types.ts';
import type { createEventSchema } from './event.validation.ts';

export type CreateEventInput = z.infer<typeof createEventSchema>;

export interface CreateEventRecord extends CreateEventInput {
  available_seats: number;
  organizer_id: PublicUser['id'];
}

export interface EventRecord extends Omit<CreateEventRecord, 'date' | 'price'> {
  id: string;
  date: Date;
  price: string;
  created_at: Date;
  updated_at: Date;
}
