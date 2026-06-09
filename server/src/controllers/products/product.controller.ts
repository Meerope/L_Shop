import type { Response, Request } from "express";
import type { Product } from "../../constants/product.model.ts";
import type { User } from "../../constants/user.model.ts";
import { readJSON, writeJSON } from "../../services/FileStorage.ts";
import { DB_PATHS, JWT_SECRET } from "../../config/db.config.ts";
import { catchAsync } from "../../utils/catchAsync.ts";
import jwt from "jsonwebtoken";

/**
 * Retrieves list of products from database.
 * Supports various query-parameters for searching, filtering, and sorting.
 * If user is authenticated, applies recommendation logic based on liked tags,
 * with a 3-day time decay, and inserts recommended products at the top.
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

    // Recommendation logic with time decay (3 days)
    const now = new Date().getTime();
    const DECAY_TIME = 3 * 24 * 60 * 60 * 1000; // 3 days
    let activeTags: string[] = [];

    const token = req.cookies.session;
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
            const users = await readJSON<User[]>(DB_PATHS.USERS);
            const user = users.find(u => u.id === decoded.id);
            if (user && user.recommendedTags) {
                activeTags = user.recommendedTags
                    .filter(t => {
                        const likedTime = new Date(t.likedAt).getTime();
                        return (now - likedTime) < DECAY_TIME;
                    })
                    .map(t => t.tag);
            }
        } catch (err) {
            // Token expired or invalid
        }
    }

    if (activeTags.length > 0) {
        const recommendedProducts = products
            .filter(p => p.tags && p.tags.some(t => activeTags.includes(t)))
            .map(p => ({ ...p, isRecommended: true }));

        const otherProducts = products
            .filter(p => !p.tags || !p.tags.some(t => activeTags.includes(t)));

        // Place up to 3 recommendations at the top
        products = [...recommendedProducts.slice(0, 3), ...otherProducts, ...recommendedProducts.slice(3)];
    }

    return res.json(products);
});

/**
 * Likes a product and adds its tags to user's recommendations list.
 */
export const likeProduct = catchAsync(async (req: Request, res: Response) => {
    const productId = req.params.id;
    const products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);
    const product = products.find(p => p.id === productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const users = await readJSON<User[]>(DB_PATHS.USERS);
    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const productTags = product.tags || [];
    if (productTags.length === 0) {
        return res.json({ message: "Product has no tags" });
    }

    if (!user.recommendedTags) {
        user.recommendedTags = [];
    }

    const now = new Date().toISOString();
    for (const tag of productTags) {
        const existingIndex = user.recommendedTags.findIndex(t => t.tag === tag);
        if (existingIndex !== -1) {
            user.recommendedTags[existingIndex].likedAt = now;
        } else {
            user.recommendedTags.push({ tag, likedAt: now });
        }
    }

    await writeJSON(DB_PATHS.USERS, users);
    return res.json({ message: "product liked", recommendedTags: user.recommendedTags });
});
