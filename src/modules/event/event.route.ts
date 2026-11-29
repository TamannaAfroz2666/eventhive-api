import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.ts';
import { handleValidation } from '../../utils/handleValidation.ts';
import {
  createEventController,
  deleteEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
} from './event.controller.ts';
import {
  createEventValidation,
  deleteEventValidation,
  getEventByIdValidation,
  updateEventValidation,
} from './event.validation.ts';

const router = Router();

router.get('/', getAllEventsController);

router.get('/:id', getEventByIdValidation,handleValidation,getEventByIdController);

router.post('/', requireAuth,createEventValidation,handleValidation,createEventController);

router.patch('/:id', requireAuth, updateEventValidation, handleValidation, updateEventController);

router.delete(
  '/:id',
  requireAuth,
  deleteEventValidation,
  handleValidation,
  deleteEventController
);

export default router;
