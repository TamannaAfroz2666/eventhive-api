import { createEvent, getAllEvents } from './event.model.ts';
import type { CreateEventInput, CreateEventRecord, EventRecord } from './event.types.ts';

export function getAllEventsService(): Promise<EventRecord[]> {
  return getAllEvents();
}

export async function createEventService(
  input: CreateEventInput,
  organizerId: CreateEventRecord['organizer_id']
): Promise<EventRecord> {
  return createEvent({
    title: input.title,
    description: input.description,
    category: input.category,
    date: input.date,
    location: input.location,
    total_seats: input.total_seats,
    available_seats: input.total_seats,
    price: input.price,
    organizer_id: organizerId,
  });
}
