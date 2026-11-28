import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.ts';
import { handleValidation } from '../../utils/handleValidation.ts';
import {
  createEventController,
  getAllEventsController,
  getEventByIdController,
} from './event.controller.ts';
import { createEventValidation, getEventByIdValidation } from './event.validation.ts';

const router = Router();

router.get('/', getAllEventsController);

router.get('/:id', getEventByIdValidation,handleValidation,getEventByIdController);

router.post('/', requireAuth,createEventValidation,handleValidation,createEventController);

export default router;
