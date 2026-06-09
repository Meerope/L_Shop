import type { Response, Request } from "express";
import { readJSON, writeJSON } from "../../services/FileStorage.ts";
import type { Basket } from "../../constants/basket.model.ts";
import type { Product } from "../../constants/product.model.ts";
import { DB_PATHS } from "../../config/db.config.ts";
import { catchAsync } from "../../utils/catchAsync.ts";
import { basketSchema } from "../../schemas/basket.schema.ts";

/**
 * Retrieves the current authenticated user's basket items.
 * Requires authMiddleware.
 * 
 * @param {Request} req - Express request.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response with the array of basket items.
 */
export const getBasket = catchAsync(async (req: Request, res: Response) => {
    const baskets = await readJSON<Basket[]>(DB_PATHS.BASKET);
    const userId = req.user?.id;
    const userBasket = baskets.find(u => u.userId === userId);

    if (!userBasket) return res.status(404).json({ message: "Basket not found" });

    return res.json(userBasket.basket);
});

/**
 * Adds a product to the user's basket, or increments the quantity count if already present.
 * Requires authMiddleware.
 * 
 * Request body:
 * - productId: string - The ID of the product to add.
 * - count: number (optional) - The quantity to add. Defaults to 1.
 * 
 * @param {Request} req - Express request containing productId in body.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response containing the updated basket items.
 */
export const addToBasket = catchAsync(async (req: Request, res: Response) => {
    const validation = basketSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ message: "Invalid product data", errors: validation.error.flatten().fieldErrors });
    }

    const { productId, count = 1 } = validation.data;

    const products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);
    const product = products.find(p => p.id === productId);

    if (!product) return res.status(404).json({ message: "Product not found" });

    const baskets = await readJSON<Basket[]>(DB_PATHS.BASKET);
    const userId = req.user?.id;
    let userBasket = baskets.find(u => u.userId === userId);

    if (!userBasket) {
        userBasket = {
            id: userId!,
            userId: userId!,
            basket: []
        };
        baskets.push(userBasket);
    }

    const item = userBasket.basket.find(i => i.product.id === productId);

    if (item) {
        item.count += count;
    } else {
        userBasket.basket.push({ product, count });
    }

    await writeJSON(DB_PATHS.BASKET, baskets);
    return res.json(userBasket.basket);
});

/**
 * Decrements the quantity count of a product in the user's basket.
 * If the quantity reaches 0 or <= 1, the product is removed from the basket.
 * Requires authMiddleware.
 * 
 * Request body:
 * - productId: string - The ID of the product.
 * 
 * @param {Request} req - Express request containing productId in body.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response containing the updated basket items.
 */
export const removeFromBasket = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "Product ID is required" });

    const baskets = await readJSON<Basket[]>(DB_PATHS.BASKET);
    const userId = req.user?.id;
    const userBasket = baskets.find(u => u.userId === userId);

    if (!userBasket) return res.status(404).json({ message: "Basket not found" });

    const item = userBasket.basket.find(i => i.product.id === productId);

    if (item) {
        if (item.count <= 1) {
            userBasket.basket = userBasket.basket.filter(i => i.product.id !== productId);
        } else {
            item.count -= 1;
        }
    }

    await writeJSON(DB_PATHS.BASKET, baskets);
    return res.json(userBasket.basket);
});

/**
 * Completely removes a product from the user's basket regardless of count.
 * Requires authMiddleware.
 * 
 * Request body:
 * - productId: string - The ID of the product.
 * 
 * @param {Request} req - Express request containing productId in body.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response containing the updated basket items.
 */
export const deleteFromBasket = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "Product ID is required" });

    const baskets = await readJSON<Basket[]>(DB_PATHS.BASKET);
    const userId = req.user?.id;
    const userBasket = baskets.find(u => u.userId === userId);

    if (!userBasket) return res.status(404).json({ message: "Basket not found" });

    userBasket.basket = userBasket.basket.filter(i => i.product.id !== productId);

    await writeJSON(DB_PATHS.BASKET, baskets);
    return res.json(userBasket.basket);
});
