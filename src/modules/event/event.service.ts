import { DatabaseError } from 'pg';
import { withTransaction } from '../../config/db.ts';
import { AppError } from '../../utils/appError.ts';
import {
  countConfirmedTickets,
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  hasConfirmedBookings,
  lockEventForUpdate,
  updateEvent,
} from './event.model.ts';
import type {
  CreateEventInput,
  CreateEventRecord,
  EventRecord,
  EventWithOrganizer,
  UpdateEventInput,
} from './event.types.ts';

export function getAllEventsService(): Promise<EventRecord[]> {
  return getAllEvents();
}

export function updateEventService(
  id: EventRecord['id'],
  input: UpdateEventInput,
  checkPermission: (organizerId: EventRecord['organizer_id']) => void
): Promise<EventRecord> {
  return withTransaction(async (client): Promise<EventRecord> => {
    const event = await lockEventForUpdate(client, id);
    if (!event) {
      throw new AppError(404, 'Event not found');
    }
    checkPermission(event.organizer_id);

    if (input.total_seats === undefined) {
      return updateEvent(client, id, input);
    }

    const sold = await countConfirmedTickets(client, id);
    const availableSeats = input.total_seats - sold;
    if (availableSeats < 0) {
      throw new AppError(400, 'Total seats cannot be lower than confirmed tickets sold');
    }

    return updateEvent(client, id, { ...input, available_seats: availableSeats });
  });
}

export async function getEventByIdService(id: EventRecord['id']): Promise<EventWithOrganizer> {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError(404, 'Event not found');
  }

  return event;
}

export function deleteEventService(
  id: EventRecord['id'],
  checkPermission: (organizerId: EventRecord['organizer_id']) => void
): Promise<void> {
  return withTransaction(async (client): Promise<void> => {
    const event = await lockEventForUpdate(client, id);
    if (!event) {
      throw new AppError(404, 'Event not found');
    }
    checkPermission(event.organizer_id);

    const confirmedBookingsMessage = 'Cannot delete an event with confirmed bookings';
    if (await hasConfirmedBookings(client, id)) {
      throw new AppError(400, confirmedBookingsMessage);
    }

    try {
      await deleteEvent(client, id);
    } catch (error: unknown) {
      if (
        error instanceof DatabaseError &&
        error.code === '23503' &&
        error.message === confirmedBookingsMessage
      ) {
        throw new AppError(400, confirmedBookingsMessage);
      }
      throw error;
    }
  });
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
