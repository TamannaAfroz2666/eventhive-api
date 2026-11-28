import { Router } from 'express';

const router = Router();
import authRoutes from '../modules/auth/auth.route';
import eventRoutes from '../modules/event/event.route.ts';

router.use('/auth', authRoutes);
router.use('/events', eventRoutes);

export default router;
