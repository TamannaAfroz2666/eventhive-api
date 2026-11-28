import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.ts';
import { handleValidation } from '../../utils/handleValidation.ts';
import { createEventController } from './event.controller.ts';
import { createEventValidation } from './event.validation.ts';

const router = Router();

router.post(
  '/',
  requireAuth,
  createEventValidation,
  handleValidation,
  createEventController
);

export default router;
