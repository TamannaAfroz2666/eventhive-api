import type { Request, Response } from 'express';
import { AppError } from '../../utils/appError.ts';
import type { EventRecord } from '../event/event.types.ts';
import { createBookingService, getUserBookingsService } from './booking.service.ts';
import type { CreateBookingInput } from './booking.types.ts';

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
