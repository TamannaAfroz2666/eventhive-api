import type { z } from 'zod';
import type { PublicUser } from '../auth/auth.types.ts';
import type { EventRecord } from '../event/event.types.ts';
import type { cancelBookingSchema, createBookingSchema } from './booking.validation.ts';

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export interface CancelBookingLocals {
  validatedParams: z.infer<typeof cancelBookingSchema>;
}

export type LockedBooking = Pick<BookingRecord, 'attendee_id' | 'status' | 'tickets_booked'>;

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

export interface UserBooking extends Pick<
  BookingRecord, 'id' | 'tickets_booked' | 'total_price' | 'status' | 'created_at'
> {
  event: Pick<EventRecord, 'id' | 'title' | 'date' | 'location'>;
}

export interface UserBookingRow extends Omit<UserBooking, 'event'> {
  event_id: UserBooking['event']['id'];
  event_title: UserBooking['event']['title'];
  event_date: UserBooking['event']['date'];
  event_location: UserBooking['event']['location'];
}
