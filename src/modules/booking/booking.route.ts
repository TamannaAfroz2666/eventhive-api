import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.ts';
import { useErrorMessage } from '../../middleware/error.middleware.ts';
import { handleValidation } from '../../utils/handleValidation.ts';
import {
  cancelBookingController,
  createBookingController,
  getUserBookingsController,
} from './booking.controller.ts';
import { cancelBookingValidation, createBookingValidation } from './booking.validation.ts';

const router = Router();

router.get('/', requireAuth, getUserBookingsController);

router.post(
  '/',
  requireAuth,
  createBookingValidation,
  handleValidation,
  createBookingController
);

router.patch(
  '/:id/cancel',
  useErrorMessage,
  requireAuth,
  cancelBookingValidation,
  handleValidation,
  cancelBookingController
);

export default router;
