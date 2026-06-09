import { Router } from 'express';
import * as controller from '../controllers/products/product.controller.ts';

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
 */
router.get('/', controller.getProducts);

export default router;
