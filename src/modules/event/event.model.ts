import { pool } from '../../config/db.ts';
import type { CreateEventRecord, EventRecord } from './event.types.ts';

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
