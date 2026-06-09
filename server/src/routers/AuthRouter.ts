import { Router } from 'express';
import * as controller from '../controllers/users/auth.controller.ts';
import { authMiddleware } from '../controllers/users/auth.middleware.ts';

const router = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Регистрация нового пользователя
 *     description: Создает нового пользователя и открывает корзину. Возвращает JWT куку сессии на 10 минут (30 минут для admin/host).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - login
 *               - password
 *               - email
 *               - phone
 *             properties:
 *               name:
 *                 type: string
 *                 example: Иван Иванов
 *               login:
 *                 type: string
 *                 example: ivan123
 *               password:
 *                 type: string
 *                 example: supersecret
 *               email:
 *                 type: string
 *                 example: ivan@example.com
 *               phone:
 *                 type: string
 *                 example: "+375291234567"
 *     responses:
 *       201:
 *         description: Пользователь успешно зарегистрирован
 *       400:
 *         description: Ошибка валидации или логин уже существует
 */
router.post('/register', controller.register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему
 *     description: Проверяет логин и пароль, выдает JWT сессию в виде httpOnly куки.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - login
 *               - password
 *             properties:
 *               login:
 *                 type: string
 *                 example: ivan123
 *               password:
 *                 type: string
 *                 example: supersecret
 *     responses:
 *       200:
 *         description: Успешный вход
 *       401:
 *         description: Неверные учетные данные
 */
router.post('/login', controller.login);

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Выход из системы
 *     description: Очищает куку сессии.
 *     responses:
 *       200:
 *         description: Успешный выход
 */
router.post('/logout', controller.logout);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Получение данных текущего пользователя
 *     description: Возвращает данные авторизованного пользователя из сессии.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Данные профиля
 *       401:
 *         description: Пользователь не авторизован
 */
router.get('/me', authMiddleware, controller.getMe);

/**
 * @openapi
 * /api/auth/locale:
 *   get:
 *     summary: Получение текущей локали пользователя
 *     description: Возвращает значение локали (ru/en), хранящееся в куках.
 *     responses:
 *       200:
 *         description: Текущая локаль
 *   post:
 *     summary: Установка локали пользователя
 *     description: Сохраняет выбранный язык в сессионную куку.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - locale
 *             properties:
 *               locale:
 *                 type: string
 *                 enum: [ru, en]
 *                 example: ru
 *     responses:
 *       200:
 *         description: Локаль успешно сохранена
 *       400:
 *         description: Неподдерживаемая локаль
 */
router.get('/locale', controller.getLocale);
router.post('/locale', controller.setLocale);

export default router;
