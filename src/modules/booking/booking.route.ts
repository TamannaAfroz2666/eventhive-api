import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.ts';
import { handleValidation } from '../../utils/handleValidation.ts';
import { createBookingController, getUserBookingsController } from './booking.controller.ts';
import { createBookingValidation } from './booking.validation.ts';

const router = Router();

router.get('/', requireAuth, getUserBookingsController);

router.post(
  '/',
  requireAuth,
  createBookingValidation,
  handleValidation,
  createBookingController
);

export default router;
