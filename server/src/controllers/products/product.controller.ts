import type { Response, Request } from "express";
import type { Product } from "../../constants/product.model.ts";
import { readJSON } from "../../services/FileStorage.ts";
import { DB_PATHS } from "../../config/db.config.ts";
import { catchAsync } from "../../utils/catchAsync.ts";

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
