import { AppError } from '../../utils/appError.ts';
import { createEvent, getAllEvents, getEventById } from './event.model.ts';
import type {
  CreateEventInput,
  CreateEventRecord,
  EventRecord,
  EventWithOrganizer,
} from './event.types.ts';

export function getAllEventsService(): Promise<EventRecord[]> {
  return getAllEvents();
}

export async function getEventByIdService(id: EventRecord['id']): Promise<EventWithOrganizer> {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError(404, 'Event not found');
  }

  return event;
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
