import { Router } from 'express';
import { signupController } from './auth.controller.ts';
import { signupValidation } from './auth.validation.ts';
import { handleValidation } from '../../utils/handleValidation.ts';


const router = Router();

router.post('/signup', signupValidation, handleValidation, signupController);

export default router;