import { Router } from 'express';
import * as controller from '../controllers/basket/basket.controller.ts';
import { authMiddleware } from '../controllers/users/auth.middleware.ts';

const router = Router();

router.use(authMiddleware);

/**
 * @openapi
 * /api/basket:
 *   get:
 *     summary: Получение содержимого корзины
 *     description: Возвращает список товаров в активной корзине пользователя. Доступно только авторизованным пользователям.
 *     responses:
 *       200:
 *         description: Список товаров в корзине
 *       401:
 *         description: Пользователь не авторизован
 *       404:
 *         description: Корзина не найдена
 */
router.get('/', controller.getBasket);

/**
 * @openapi
 * /api/basket/add:
 *   post:
 *     summary: Добавление товара в корзину
 *     description: Добавляет товар или увеличивает его количество в корзине на 1.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 example: "1"
 *               count:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Товар успешно добавлен, возвращает обновленный список товаров
 *       400:
 *         description: Некорректные параметры
 *       401:
 *         description: Пользователь не авторизован
 *       404:
 *         description: Товар или корзина не найдены
 */
router.post('/add', controller.addToBasket);

/**
 * @openapi
 * /api/basket/remove:
 *   post:
 *     summary: Уменьшение количества товара в корзине
 *     description: Уменьшает количество товара на 1. Если количество достигает 0, удаляет товар из корзины.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 example: "1"
 *     responses:
 *       200:
 *         description: Количество товара уменьшено, возвращает обновленный список товаров
 *       401:
 *         description: Пользователь не авторизован
 *       404:
 *         description: Корзина не найдена
 */
router.post('/remove', controller.removeFromBasket);

/**
 * @openapi
 * /api/basket/delete:
 *   post:
 *     summary: Удаление товара из корзины
 *     description: Полностью удаляет товар из корзины вне зависимости от его количества.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 example: "1"
 *     responses:
 *       200:
 *         description: Товар успешно удален, возвращает обновленный список товаров
 *       401:
 *         description: Пользователь не авторизован
 *       404:
 *         description: Корзина не найдена
 */
router.post('/delete', controller.deleteFromBasket);

export default router;
