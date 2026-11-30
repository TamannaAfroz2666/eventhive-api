import type { RequestHandler } from 'express';
import { z } from 'zod';

export const createBookingSchema = z.object({
  event_id: z.uuid(),
  tickets_booked: z.number().int().positive().max(2_147_483_647),
});

export const createBookingValidation: RequestHandler = (req, res, next): void => {
  res.locals.validationResult = createBookingSchema.safeParse(req.body);
  next();
};

export const cancelBookingSchema = z.object({
  id: z.uuid({ error: 'Booking ID must be a valid UUID' }),
});

export const cancelBookingValidation: RequestHandler = (req, res, next): void => {
  res.locals.paramsValidationResult = cancelBookingSchema.safeParse(req.params);
  next();
};

