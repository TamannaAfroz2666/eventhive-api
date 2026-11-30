import { withTransaction } from '../../config/db.ts';
import { AppError } from '../../utils/appError.ts';
import { lockEventForUpdate } from '../event/event.model.ts';
import type { EventRecord } from '../event/event.types.ts';
import {
  calculateBookingTotal,
  cancelBooking,
  createBooking,
  decrementAvailableSeats,
  getBookingEventId,
  getUserBookings,
  lockBookingForUpdate,
  restoreAvailableSeats,
} from './booking.model.ts';
import type { BookingRecord, CreateBookingInput, CreateBookingRecord, UserBooking } from './booking.types.ts';

export function cancelBookingService(
  id: BookingRecord['id'],
  checkPermission: (attendeeId: BookingRecord['attendee_id']) => void
): Promise<BookingRecord> {
  return withTransaction(async (client): Promise<BookingRecord> => {
    const eventId = await getBookingEventId(client, id);
    if (!eventId) {
      throw new AppError(404, 'Booking not found');
    }

    const event = await lockEventForUpdate(client, eventId);
    if (!event) {
      throw new AppError(404, 'Booking not found');
    }

    const booking = await lockBookingForUpdate(client, id, eventId);
    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }
    checkPermission(booking.attendee_id);

    if (booking.status === 'cancelled') {
      throw new AppError(409, 'Booking is already cancelled');
    }
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(400, 'Cannot cancel a booking after the event has started');
    }

    const cancelledBooking = await cancelBooking(client, id);
    await restoreAvailableSeats(client, eventId, booking.tickets_booked);
    return cancelledBooking;
  });
}

export function getUserBookingsService(
  attendeeId: BookingRecord['attendee_id']
): Promise<UserBooking[]> {
  return getUserBookings(attendeeId);
}

export function createBookingService(
  input: CreateBookingInput,
  attendeeId: CreateBookingRecord['attendee_id'],
  checkPermission: (organizerId: EventRecord['organizer_id']) => void
): Promise<BookingRecord> {
  return withTransaction(async (client): Promise<BookingRecord> => {
    const event = await lockEventForUpdate(client, input.event_id);
    if (!event) {
      throw new AppError(404, 'Event not found');
    }
    checkPermission(event.organizer_id);

    if (event.date.getTime() <= Date.now()) {
      throw new AppError(400, 'Event date has already passed');
    }
    if (event.available_seats < input.tickets_booked) {
      throw new AppError(400, 'Insufficient seats available');
    }

    const totalPrice = await calculateBookingTotal(client, event.price, input.tickets_booked);
    await decrementAvailableSeats(client, input.event_id, input.tickets_booked);
    return createBooking(client, {
      ...input, 
      attendee_id: attendeeId,
      total_price: totalPrice,
    }); 
  });
}
