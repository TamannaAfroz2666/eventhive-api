import type { z } from 'zod';
import type { PublicUser } from '../auth/auth.types.ts';
import type { createBookingSchema } from './booking.validation.ts';

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export interface CreateBookingRecord extends CreateBookingInput {
  attendee_id: PublicUser['id'];
  total_price: string;
}

export interface BookingRecord extends CreateBookingRecord {
  id: string;
  status: 'confirmed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}
