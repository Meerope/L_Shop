import type { Response, Request } from "express";
import type { Product } from "../../constants/product.model.ts";
import type { User } from "../../constants/user.model.ts";
import { readJSON, writeJSON } from "../../services/FileStorage.ts";
import { DB_PATHS, JWT_SECRET } from "../../config/db.config.ts";
import { catchAsync } from "../../utils/catchAsync.ts";
import { getActiveTags } from "../../utils/recommendation.ts";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";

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
    const now = Date.now();
    let activeTags: string[] = [];

    const token = req.cookies.session;
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
            const users = await readJSON<User[]>(DB_PATHS.USERS);
            const user = users.find(u => u.id === decoded.id);
            if (user && user.recommendedTags) {
                activeTags = getActiveTags(user.recommendedTags, now);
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

/**
 * Creates a new product.
 */
export const createProduct = catchAsync(async (req: Request, res: Response) => {
    const { title, price, description, category, image, available, tags } = req.body;

    if (!title || price === undefined || !description || !category) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);
    
    // Generate unique numeric ID as string for consistency
    const nextId = (Math.max(...products.map(p => Number(p.id) || 0), 0) + 1).toString();

    const newProduct: Product = {
        id: nextId,
        title,
        price: Number(price),
        description,
        category,
        image: image || "https://placehold.co/200x200?text=Product",
        rating: { rate: 0, count: 0 },
        available: available !== undefined ? Boolean(available) : true,
        tags: Array.isArray(tags) ? tags : [],
        comments: []
    };

    products.push(newProduct);
    await writeJSON(DB_PATHS.PRODUCTS, products);

    return res.status(201).json(newProduct);
});

/**
 * Updates an existing product details.
 */
export const updateProduct = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, price, description, category, image, available, tags } = req.body;

    const products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);
    const productIndex = products.findIndex(p => p.id === id);

    if (productIndex === -1) {
        return res.status(404).json({ message: "Product not found" });
    }

    const product = products[productIndex];

    if (title !== undefined) product.title = title;
    if (price !== undefined) product.price = Number(price);
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = image;
    if (available !== undefined) product.available = Boolean(available);
    if (tags !== undefined) product.tags = Array.isArray(tags) ? tags : [];

    await writeJSON(DB_PATHS.PRODUCTS, products);
    return res.json(product);
});

/**
 * Deletes a product from database.
 */
export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);
    const productIndex = products.findIndex(p => p.id === id);

    if (productIndex === -1) {
        return res.status(404).json({ message: "Product not found" });
    }

    products.splice(productIndex, 1);
    await writeJSON(DB_PATHS.PRODUCTS, products);

    return res.json({ message: "Product deleted successfully" });
});

/**
 * Adds a review/comment to a product and updates its average rating.
 */
export const addReview = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { text, rating } = req.body;

    const ratingNum = Number(rating);
    if (!text || isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        return res.status(400).json({ message: "Invalid review text or rating (must be 1-5)" });
    }

    const userId = req.user?.id;
    const userName = req.user?.name;
    if (!userId || !userName) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const products = await readJSON<Product[]>(DB_PATHS.PRODUCTS);
    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    if (!product.comments) {
        product.comments = [];
    }

    const newComment = {
        id: uuid(),
        userId,
        userName,
        text,
        rating: ratingNum,
        date: new Date().toISOString()
    };

    product.comments.push(newComment);

    // Update overall product rating
    const oldCount = product.rating?.count || 0;
    const oldRate = product.rating?.rate || 0;
    const newCount = oldCount + 1;
    const newRate = ((oldRate * oldCount) + ratingNum) / newCount;

    product.rating = {
        rate: Number(newRate.toFixed(2)),
        count: newCount
    };

    await writeJSON(DB_PATHS.PRODUCTS, products);

    return res.status(201).json({ message: "Review added", product });
});


