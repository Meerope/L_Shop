import { Router } from 'express';
import * as controller from '../controllers/users/auth.controller.ts';
import { authMiddleware } from '../controllers/users/auth.middleware.ts';

const router = Router();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/logout', controller.logout);
router.get('/me', authMiddleware, controller.getMe);

export default router;
