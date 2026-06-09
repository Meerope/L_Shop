import type { Response, Request } from "express";
import { readJSON, writeJSON } from "../../services/FileStorage.ts";
import type { Basket } from "../../constants/basket.model.ts";
import type { Delivery } from "../../constants/delivery.model.ts";
import { DB_PATHS } from "../../config/db.config.ts";
import { v4 as uuid } from "uuid";
import { catchAsync } from "../../utils/catchAsync.ts";
import { deliverySchema } from "../../schemas/delivery.schema.ts";

/**
 * Retrieves the delivery orders placed by the current authenticated user.
 * Requires authMiddleware.
 * 
 * @param {Request} req - Express request.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response with the user's delivery orders list.
 */
export const getDeliveries = catchAsync(async (req: Request, res: Response) => {
    const deliveries = await readJSON<Delivery[]>(DB_PATHS.DELIVERY);
    const userId = req.user?.id;
    const userDeliveries = deliveries.filter(d => d.userId === userId);

    return res.json(userDeliveries);
});

/**
 * Creates a new delivery order.
 * Validates shipping address, phone, email, paymentMethod, and card credentials.
 * Reads the current basket, calculates subtotal, saves the order, and clears the user's basket.
 * Requires authMiddleware.
 * 
 * Request body:
 * - address: string
 * - phone: string
 * - email: string
 * - paymentMethod: 'card' | 'cash'
 * - paymentDetails: object (cardNumber, cardExpiry, cvv) - required if paymentMethod is 'card'
 * 
 * @param {Request} req - Express request.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response with delivery creation confirmation and order ID.
 */
export const createDelivery = catchAsync(async (req: Request, res: Response) => {
    const validation = deliverySchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ message: "Invalid delivery data", errors: validation.error.flatten().fieldErrors });
    }

    const { address, phone, email, paymentMethod, paymentDetails } = validation.data;

    const baskets = await readJSON<Basket[]>(DB_PATHS.BASKET);
    const userId = req.user?.id;
    const userBasket = baskets.find(u => u.userId === userId);

    if (!userBasket || userBasket.basket.length === 0) {
        return res.status(400).json({ message: "Basket is empty" });
    }

    const totalPrice = userBasket.basket.reduce((total, item) => total + item.product.price * item.count, 0);

    const deliveries = await readJSON<Delivery[]>(DB_PATHS.DELIVERY);
    const newDelivery: Delivery = {
        id: uuid(),
        userId: userId!,
        items: userBasket.basket,
        totalPrice,
        address,
        phone,
        email,
        paymentMethod,
        paymentDetails,
        date: new Date().toISOString()
    };

    deliveries.push(newDelivery);
    await writeJSON(DB_PATHS.DELIVERY, deliveries);

    // Clear user's basket
    userBasket.basket = [];
    await writeJSON(DB_PATHS.BASKET, baskets);

    res.json({ message: "delivery created", deliveryId: newDelivery.id });
});
