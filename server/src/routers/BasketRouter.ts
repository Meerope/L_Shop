import { Router } from 'express';
import * as controller from '../controllers/basket/basket.controller.ts';
import { authMiddleware } from '../controllers/users/auth.middleware.ts';

const router = Router();

// Cart is only accessible for authorized users
router.use(authMiddleware);

router.get('/', controller.getBasket);
router.post('/add', controller.addToBasket);
router.post('/remove', controller.removeFromBasket);
router.post('/delete', controller.deleteFromBasket);

export default router;
