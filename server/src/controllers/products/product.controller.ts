import type { Response, Request } from "express";
import type { Product } from "../../constants/product.model.ts";
import { readJSON } from "../../services/FileStorage.ts";
import { DB_PATHS } from "../../config/db.config.ts";
import { catchAsync } from "../../utils/catchAsync.ts";

/**
 * Retrieves list of products from database.
 * Supports various query-parameters for searching, filtering, and sorting.
 * 
 * Query Parameters:
 * - search: string - Searches within title and description (case-insensitive).
 * - category: string - Filters products by category.
 * - available: string ('true'|'false') - Filters products by availability.
 * - minPrice: number - Filters products with price >= minPrice.
 * - maxPrice: number - Filters products with price <= maxPrice.
 * - sort: string ('price') - Sorts catalog items by price.
 * - order: string ('asc'|'desc') - Specifies sorting order. Defaults to 'asc'.
 * 
 * @param {Request} req - Express request containing query parameters.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response with the filtered and sorted list of products.
 */
export const getProducts = catchAsync(async (req: Request, res: Response) => {
    let products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);

    const search = req.query.search as string;
    if (search) {
        products = products.filter(p =>
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase())
        );
    }

    const category = req.query.category as string;
    if (category && category !== "All") {
        products = products.filter(p => p.category === category);
    }

    const available = req.query.available;
    if (available !== undefined) {
        products = products.filter(p => p.available === (available === "true"));
    }

    const minPrice = Number(req.query.minPrice);
    if (!isNaN(minPrice) && minPrice > 0) {
        products = products.filter(p => p.price >= minPrice);
    }

    const maxPrice = Number(req.query.maxPrice);
    if (!isNaN(maxPrice) && maxPrice > 0) {
        products = products.filter(p => p.price <= maxPrice);
    }

    const sort = req.query.sort as string;
    const order = req.query.order as string || 'asc';

    if (sort === "price") {
        products = [...products].sort((a, b) => {
            return order === 'desc' ? b.price - a.price : a.price - b.price;
        });
    }

    return res.json(products);
});
