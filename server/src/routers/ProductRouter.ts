import { Router } from 'express';
import * as controller from '../controllers/products/product.controller.ts';
import { authMiddleware, requireRole } from '../controllers/users/auth.middleware.ts';

const router = Router();

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: Получение каталога товаров
 *     description: Возвращает список товаров. Поддерживает поиск, фильтрацию по цене, категории, доступности и сортировку по цене.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Поиск по названию или описанию товара
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Категория товара (например, "electronics")
 *       - in: query
 *         name: available
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Фильтр по наличию
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Минимальная цена
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Максимальная цена
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [price]
 *         description: Сортировать по цене
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Направление сортировки (asc - по возрастанию, desc - по убыванию)
 *     responses:
 *       200:
 *         description: Успешно получен список товаров
 *   post:
 *     summary: Создание нового товара
 *     description: Добавляет новый товар в каталог. Доступно только пользователям с ролью host.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - price
 *               - description
 *               - category
 *             properties:
 *               title:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               image:
 *                 type: string
 *               available:
 *                 type: boolean
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Товар успешно создан
 *       400:
 *         description: Некорректные параметры
 *       401:
 *         description: Пользователь не авторизован
 *       403:
 *         description: Недостаточно прав
 */
router.get('/', controller.getProducts);
router.post('/', authMiddleware, requireRole(['host']), controller.createProduct);

/**
 * @openapi
 * /api/products/{id}/like:
 *   post:
 *     summary: Добавление отметки «Нравится» товару
 *     description: Добавляет теги товара в список рекомендаций пользователя для персонализации выдачи. Требует авторизации.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Идентификатор товара
 *     responses:
 *       200:
 *         description: Отметка «Нравится» успешно сохранена
 *       401:
 *         description: Пользователь не авторизован
 *       404:
 *         description: Товар не найден
 */
router.post('/:id/like', authMiddleware, controller.likeProduct);

/**
 * @openapi
 * /api/products/{id}:
 *   put:
 *     summary: Обновление информации о товаре
 *     description: Изменяет поля существующего товара. Доступно только пользователям с ролью host.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               image:
 *                 type: string
 *               available:
 *                 type: boolean
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Товар успешно обновлен
 *       401:
 *         description: Пользователь не авторизован
 *       403:
 *         description: Недостаточно прав
 *       404:
 *         description: Товар не найден
 *   delete:
 *     summary: Удаление товара
 *     description: Полностью удаляет товар из каталога. Доступно только пользователям с ролью host.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Товар успешно удален
 *       401:
 *         description: Пользователь не авторизован
 *       403:
 *         description: Недостаточно прав
 *       404:
 *         description: Товар не найден
 */
router.put('/:id', authMiddleware, requireRole(['host']), controller.updateProduct);
router.delete('/:id', authMiddleware, requireRole(['host']), controller.deleteProduct);

/**
 * @openapi
 * /api/products/{id}/reviews:
 *   post:
 *     summary: Добавление отзыва к товару
 *     description: Добавляет новый отзыв (комментарий и оценку от 1 до 5) к товару и пересчитывает его рейтинг. Требует авторизации.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Идентификатор товара
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *               - rating
 *             properties:
 *               text:
 *                 type: string
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *     responses:
 *       201:
 *         description: Отзыв успешно добавлен
 *       400:
 *         description: Некорректные параметры
 *       401:
 *         description: Пользователь не авторизован
 *       404:
 *         description: Товар не найден
 */
router.post('/:id/reviews', authMiddleware, controller.addReview);

export default router;
