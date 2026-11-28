import { Router } from 'express';

const router = Router();
import authRoutes from '../modules/auth/auth.route';

router.use('/auth', authRoutes);

export default router;