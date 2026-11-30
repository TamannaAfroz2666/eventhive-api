import type { PoolClient } from 'pg';
import { pool } from '../../config/db.ts';
import type { EventRecord } from '../event/event.types.ts';
import type {
  BookingRecord,
  CreateBookingInput,
  CreateBookingRecord,
  LockedBooking,
  UserBooking,
  UserBookingRow,
} from './booking.types.ts';

export async function getBookingEventId(
  client: PoolClient,
  id: BookingRecord['id']
): Promise<BookingRecord['event_id'] | undefined> {
  const result = await client.query<Pick<BookingRecord, 'event_id'>>(
    'SELECT event_id FROM bookings WHERE id = $1',
    [id]
  );
  return result.rows[0]?.event_id;
}

export async function lockBookingForUpdate(
  client: PoolClient,
  id: BookingRecord['id'],
  eventId: BookingRecord['event_id']
): Promise<LockedBooking | undefined> {
  const result = await client.query<LockedBooking>(
    `
      SELECT attendee_id, status, tickets_booked
      FROM bookings
      WHERE id = $1 AND event_id = $2
      FOR UPDATE
    `,
    [id, eventId]
  );
  return result.rows[0];
}

export async function cancelBooking(
  client: PoolClient,
  id: BookingRecord['id']
): Promise<BookingRecord> {
  const result = await client.query<BookingRecord>(
    `
      UPDATE bookings SET status = 'cancelled' WHERE id = $1
      RETURNING id, event_id, attendee_id, tickets_booked, total_price::text AS total_price,
        status, created_at, updated_at
    `,
    [id]
  );
  const booking = result.rows[0];
  if (!booking) {
    throw new Error('Booking update returned no result');
  }
  return booking;
}

export async function restoreAvailableSeats(
  client: PoolClient,
  eventId: BookingRecord['event_id'],
  ticketsBooked: BookingRecord['tickets_booked']
): Promise<void> {
  const result = await client.query(
    'UPDATE events SET available_seats = available_seats + $2 WHERE id = $1',
    [eventId, ticketsBooked]
  );
  if (result.rowCount !== 1) {
    throw new Error('Event seat update returned no result');
  }
}

export async function getUserBookings(
  attendeeId: BookingRecord['attendee_id']
): Promise<UserBooking[]> {
  const result = await pool.query<UserBookingRow>(
    `
      SELECT b.id, b.tickets_booked, b.total_price::text AS total_price,
        b.status, b.created_at, e.id AS event_id, e.title AS event_title,
        e.date AS event_date, e.location AS event_location
      FROM bookings AS b
      JOIN events AS e ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `,
    [attendeeId]
  );

  return result.rows.map((row): UserBooking => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
}

export async function calculateBookingTotal(
  client: PoolClient,
  price: EventRecord['price'],
  ticketsBooked: CreateBookingInput['tickets_booked']
): Promise<CreateBookingRecord['total_price']> {
  const result = await client.query<Pick<CreateBookingRecord, 'total_price'>>(
    'SELECT ROUND($1::numeric * $2::integer, 2)::text AS total_price',
    [price, ticketsBooked]
  );
  return result.rows[0].total_price;
}

export async function decrementAvailableSeats(
  client: PoolClient,
  eventId: CreateBookingInput['event_id'],
  ticketsBooked: CreateBookingInput['tickets_booked']
): Promise<void> {
  await client.query(
    'UPDATE events SET available_seats = available_seats - $2 WHERE id = $1',
    [eventId, ticketsBooked]
  );
}

export async function createBooking(
  client: PoolClient,
  input: CreateBookingRecord
): Promise<BookingRecord> {
  const result = await client.query<BookingRecord>(
    `
      INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING id, event_id, attendee_id, tickets_booked, total_price::text AS total_price,
        status, created_at, updated_at
    `,
    [input.event_id, input.attendee_id, input.tickets_booked, input.total_price]
  );

  const booking = result.rows[0];
  if (!booking) {
    throw new Error('Booking insert returned no result');
  }
  return booking;
}
