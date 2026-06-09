import { Router } from 'express';
import * as controller from '../controllers/delivery/delivery.controller.ts';
import { authMiddleware } from '../controllers/users/auth.middleware.ts';

const router = Router();

router.use(authMiddleware);

/**
 * @openapi
 * /api/delivery:
 *   get:
 *     summary: Получение оформленных доставок
 *     description: Возвращает список всех заказов доставки текущего пользователя.
 *     responses:
 *       200:
 *         description: Список оформленных заказов
 *       401:
 *         description: Пользователь не авторизован
 */
router.get('/', controller.getDeliveries);

/**
 * @openapi
 * /api/delivery/create:
 *   post:
 *     summary: Оформление нового заказа доставки
 *     description: Создает новый заказ на основе содержимого корзины, списывает товары и очищает корзину.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - address
 *               - phone
 *               - email
 *               - paymentMethod
 *             properties:
 *               address:
 *                 type: string
 *                 example: Минск, ул. Ленина, д. 5, кв. 10
 *               phone:
 *                 type: string
 *                 example: "+375291234567"
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, card]
 *                 example: cash
 *               paymentDetails:
 *                 type: object
 *                 properties:
 *                   cardNumber:
 *                     type: string
 *                     example: "1234567890123456"
 *                   cardExpiry:
 *                     type: string
 *                     example: "12/28"
 *                   cvv:
 *                     type: string
 *                     example: "123"
 *     responses:
 *       200:
 *         description: Заказ успешно оформлен, корзина очищена
 *       400:
 *         description: Некорректные параметры или пустая корзина
 *       401:
 *         description: Пользователь не авторизован
 */
router.post('/create', controller.createDelivery);

export default router;
