import { Router } from 'express';
import * as controller from '../controllers/delivery/delivery.controller.ts';
import { authMiddleware } from '../controllers/users/auth.middleware.ts';

const router = Router();

// Delivery is only accessible for authorized users
router.use(authMiddleware);

router.get('/', controller.getDeliveries);
router.post('/create', controller.createDelivery);

export default router;
