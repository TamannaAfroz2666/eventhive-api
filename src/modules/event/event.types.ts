import type { z } from 'zod';
import type { PublicUser } from '../auth/auth.types.ts';
import type {
  createEventSchema,
  getEventByIdSchema,
  updateEventSchema,
} from './event.validation.ts';

export type CreateEventInput = z.infer<typeof createEventSchema>;

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export interface UpdateEventRecord extends UpdateEventInput {
  available_seats?: number;
}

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

export interface GetEventByIdLocals {
  validatedParams: z.infer<typeof getEventByIdSchema>;
}

export type LockedEvent = Pick<EventRecord, 'organizer_id' | 'date' | 'available_seats' | 'price'>;

export interface EventWithOrganizer extends EventRecord {
  organizer: Pick<PublicUser, 'id' | 'name' | 'email'>;
}
