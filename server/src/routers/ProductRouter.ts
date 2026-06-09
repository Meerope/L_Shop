import { Router } from 'express';
import * as controller from '../controllers/products/product.controller.ts';

const router = Router();

router.get('/', controller.getProducts);

export default router;
