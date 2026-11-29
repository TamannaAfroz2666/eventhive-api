import type { RequestHandler } from 'express';
import { z } from 'zod';

export const createEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  category: z.string().trim().min(1, 'Category is required'),
  date: z.iso.datetime({ offset: true }),
  location: z.string().trim().min(1, 'Location is required'),
  total_seats: z.number().int().positive(),
  price: z.number().finite().nonnegative().refine(
    (price: number): boolean =>
      /^\d+(?:\.\d{1,2})?$/.test(price.toString()) || price >= 1e21,
    'Price must have at most two decimal places'
  ),
});

export const createEventValidation: RequestHandler = (req, res, next): void => {
  res.locals.validationResult = createEventSchema.safeParse(req.body);
  next();
};

export const getEventByIdSchema = z.object({
  id: z.uuid(),
});

export const getEventByIdValidation: RequestHandler = (req, res, next): void => {
  res.locals.paramsValidationResult = getEventByIdSchema.safeParse(req.params);
  next();
};

export const deleteEventValidation = getEventByIdValidation;

export const updateEventSchema = createEventSchema.partial().refine(
  (input): boolean => Object.values(input).some((value) => value !== undefined),
  'Provide at least one updatable event field'
);

export const updateEventValidation: RequestHandler = (req, res, next): void => {
  res.locals.paramsValidationResult = getEventByIdSchema.safeParse(req.params);
  res.locals.validationResult = updateEventSchema.safeParse(req.body);
  next();
};
