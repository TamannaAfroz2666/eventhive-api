import { Router } from 'express';

const router = Router();
import authRoutes from '../modules/auth/auth.route.ts';
import bookingRoutes from '../modules/booking/booking.route.ts';
import eventRoutes from '../modules/event/event.route.ts';

router.use('/auth', authRoutes);
router.use('/events', eventRoutes);
router.use('/bookings', bookingRoutes);

export default router;
