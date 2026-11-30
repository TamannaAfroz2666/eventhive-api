import type { Request, Response } from 'express';
import { AppError } from '../../utils/appError.ts';
import type { EventRecord } from '../event/event.types.ts';
import {
  cancelBookingService,
  createBookingService,
  getUserBookingsService,
} from './booking.service.ts';
import type { BookingRecord, CancelBookingLocals, CreateBookingInput } from './booking.types.ts';

export async function cancelBookingController(
  req: Request,
  res: Response<unknown, CancelBookingLocals>
): Promise<void> {
  const user = req.user;
  if (!user) {
    throw new AppError(401, 'Authentication required');
  }

  const data = await cancelBookingService(
    res.locals.validatedParams.id,
    (attendeeId: BookingRecord['attendee_id']): void => {
      if (attendeeId !== user.id) {
        throw new AppError(403, 'You can only cancel your own bookings');
      }
    }
  );

  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully',
    data,
  });
}

export async function getUserBookingsController(req: Request, res: Response): Promise<void> {
  const user = req.user;
  if (!user) {
    throw new AppError(401, 'Authentication required');
  }

  const data = await getUserBookingsService(user.id);

  res.status(200).json({
    success: true,
    message: 'Bookings retrieved successfully',
    data,
  });
}

export async function createBookingController(
  req: Request<Record<string, never>, unknown, CreateBookingInput>,
  res: Response
): Promise<void> {
  const user = req.user;
  if (!user) {
    throw new AppError(401, 'Authentication required');
  }

  const data = await createBookingService(
    req.body,
    user.id,
    (organizerId: EventRecord['organizer_id']): void => {
      if (organizerId === user.id) {
        throw new AppError(403, 'Cannot book your own event');
      }
    }
  );

  res.status(201).json({
    success: true,
    message: 'Tickets booked successfully',
    data,
  });
}
