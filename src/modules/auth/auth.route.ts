import { Router } from 'express';
import { loginController, signupController } from './auth.controller.ts';
import { loginValidation, signupValidation } from './auth.validation.ts';
import { handleValidation } from '../../utils/handleValidation.ts';


const router = Router();

router.post('/signup', signupValidation, handleValidation, signupController);
router.post('/login', loginValidation, handleValidation, loginController);

export default router;
