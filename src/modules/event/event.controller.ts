import type { Request, Response } from 'express';
import { AppError } from '../../utils/appError.ts';
import {
  createEventService,
  deleteEventService,
  getAllEventsService,
  getEventByIdService,
  updateEventService,
} from './event.service.ts';
import type { CreateEventInput, EventRecord, GetEventByIdLocals, UpdateEventInput } from './event.types.ts';

export async function getAllEventsController(
  _req: Request,
  res: Response
): Promise<void> {
  const data = await getAllEventsService();

  res.status(200).json({
    success: true,
    message: 'Events retrieved successfully',
    data,
  });
}

export async function getEventByIdController(
  _req: Request,
  res: Response<unknown, GetEventByIdLocals>
): Promise<void> {
  const data = await getEventByIdService(res.locals.validatedParams.id);

  res.status(200).json({
    success: true,
    message: 'Event retrieved successfully',
    data,
  });
}

export async function createEventController(
  req: Request<Record<string, never>, unknown, CreateEventInput>,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw new AppError(401, 'Authentication required');
  }

  if (req.user.role !== 'organizer') {
    throw new AppError(403, 'Permission denied');
  }

  const data = await createEventService(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data,
  });
}

export async function updateEventController(
  req: Request<{ id: string }, unknown, UpdateEventInput>,
  res: Response<unknown, GetEventByIdLocals>
): Promise<void> {
  const user = req.user;
  if (!user) {
    throw new AppError(401, 'Authentication required');
  }

  const data = await updateEventService(
    res.locals.validatedParams.id,
    req.body,
    (organizerId: EventRecord['organizer_id']): void => {
      if (user.role !== 'organizer' || organizerId !== user.id) {
        throw new AppError(403, 'Permission denied');
      }
    }
  );

  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data,
  });
}

export async function deleteEventController(
  req: Request,
  res: Response<unknown, GetEventByIdLocals>
): Promise<void> {
  const user = req.user;
  if (!user) {
    throw new AppError(401, 'Authentication required');
  }

  await deleteEventService(
    res.locals.validatedParams.id,
    (organizerId: EventRecord['organizer_id']): void => {
      if (user.role !== 'organizer' || organizerId !== user.id) {
        throw new AppError(403, 'Permission denied');
      }
    }
  );

  res.status(200).json({
    success: true,
    message: 'Event deleted successfully',
    data: null,
  });
}
