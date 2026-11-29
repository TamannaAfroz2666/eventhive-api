import type { PoolClient } from 'pg';
import { pool } from '../../config/db.ts';
import type {
  CreateEventRecord,
  EventRecord,
  EventWithOrganizer,
  LockedEvent,
  UpdateEventRecord,
} from './event.types.ts';

export async function getAllEvents(): Promise<EventRecord[]> {
  const result = await pool.query<EventRecord>(
    `
      SELECT id, title, description, category, date, location, total_seats,
        available_seats, ROUND(price, 2) AS price, organizer_id, created_at, updated_at
      FROM events
      ORDER BY created_at DESC
    `
  );

  return result.rows;
}

export async function getEventById(
  id: EventRecord['id']
): Promise<EventWithOrganizer | undefined> {
  const result = await pool.query<EventWithOrganizer>(
    `
      SELECT e.id, e.title, e.description, e.category, e.date, e.location,
        e.total_seats, e.available_seats, ROUND(e.price, 2) AS price,
        e.organizer_id,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer,
        e.created_at, e.updated_at
      FROM events AS e
      JOIN users AS u ON e.organizer_id = u.id
      WHERE e.id = $1
    `,
    [id]
  );

  return result.rows[0];
}

export async function createEvent(input: CreateEventRecord): Promise<EventRecord> {
  const result = await pool.query<EventRecord>(
    `
      INSERT INTO events (
        title, description, category, date, location, total_seats,
        available_seats, price, organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, title, description, category, date, location, total_seats,
        available_seats, ROUND(price, 2) AS price, organizer_id, created_at, updated_at
    `,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.available_seats,
      input.price,
      input.organizer_id,
    ]
  );

  const event = result.rows[0];

  if (!event) {
    throw new Error('Event insert returned no result');
  }

  return event;
}

export async function lockEventForUpdate(
  client: PoolClient,
  id: EventRecord['id']
): Promise<LockedEvent | undefined> {
  const result = await client.query<LockedEvent>(
    'SELECT organizer_id, date, available_seats, price FROM events WHERE id = $1 FOR UPDATE',
    [id]
  );
  return result.rows[0];
}

export async function countConfirmedTickets(
  client: PoolClient,
  id: EventRecord['id']
): Promise<number> {
  const result = await client.query<{ sold: string }>(
    `
      SELECT COALESCE(SUM(tickets_booked), 0)::text AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    `,
    [id]
  );
  return Number(result.rows[0].sold);
}

export async function hasConfirmedBookings(
  client: PoolClient,
  id: EventRecord['id']
): Promise<boolean> {
  const result = await client.query<{ has_confirmed_bookings: boolean }>(
    `
      SELECT EXISTS (
        SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed'
      ) AS has_confirmed_bookings
    `,
    [id]
  );
  return result.rows[0].has_confirmed_bookings;
}

export async function deleteEvent(
  client: PoolClient,
  id: EventRecord['id']
): Promise<void> {
  await client.query('DELETE FROM events WHERE id = $1', [id]);
}

const updateColumns = {
  title: 'title',
  description: 'description',
  category: 'category',
  date: 'date',
  location: 'location',
  total_seats: 'total_seats',
  price: 'price',
  available_seats: 'available_seats',
} as const satisfies Record<keyof UpdateEventRecord, string>;

export async function updateEvent(
  client: PoolClient,
  id: EventRecord['id'],
  input: UpdateEventRecord
): Promise<EventRecord> {
  const values: (string | number)[] = [];
  const assignments: string[] = [];

  for (const field of Object.keys(updateColumns) as (keyof UpdateEventRecord)[]) {
    const value = input[field];
    if (value !== undefined) {
      values.push(value);
      assignments.push(`${updateColumns[field]} = $${values.length}`);
    }
  }

  values.push(id);
  const result = await client.query<EventRecord>(
    `
      UPDATE events
      SET ${assignments.join(', ')}
      WHERE id = $${values.length}
      RETURNING id, title, description, category, date, location, total_seats,
        available_seats, ROUND(price, 2) AS price, organizer_id, created_at, updated_at
    `,
    values
  );

  const event = result.rows[0];
  if (!event) {
    throw new Error('Event update returned no result');
  }
  return event;
}
