import type { Request, Response } from "express";
import type { User } from "../../constants/user.model.ts";
import type { Basket } from "../../constants/basket.model.ts";
import { readJSON, writeJSON } from "../../services/FileStorage.ts";
import { v4 as uuid } from "uuid";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { DB_PATHS, JWT_SECRET } from "../../config/db.config.ts";
import { registerSchema, loginSchema } from "../../schemas/auth.schema.ts";

const SALT_ROUNDS = 10;
const COOKIE_MAX_AGE = 600000; // 10 minutes
const ADMIN_COOKIE_MAX_AGE = 1800000; // 30 minutes for host/admin

/**
 * Registers a new user in the system.
 * Validates the body parameters (name, login, password, email, phone).
 * Automatically initializes an empty basket for the user.
 * Generates and sets a session JWT cookie.
 * 
 * @param {Request} req - Express request containing registration fields in body.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response with the registered user profile (excluding password).
 */
export const register = async (req: Request, res: Response) => {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ 
            message: "Validation failed", 
            errors: validation.error.flatten().fieldErrors 
        });
    }

    const { name, login, password, email, phone } = validation.data;

    const users = await readJSON<User[]>(DB_PATHS.USERS);

    if (users.some(u => u.login.toLowerCase() === login.toLowerCase())) {
        return res.status(400).json({ message: "Login already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const role = (login.toLowerCase() === 'admin' || login.toLowerCase() === 'host') ? 'host' : 'user';

    const newUser: User = {
        id: uuid(),
        name,
        login,
        password: hashedPassword,
        email,
        phone,
        role,
        recommendedTags: []
    };

    users.push(newUser);
    await writeJSON(DB_PATHS.USERS, users);

    const baskets = await readJSON<Basket[]>(DB_PATHS.BASKET);
    const newBasket: Basket = {
        id: newUser.id,
        userId: newUser.id,
        basket: []
    };
    baskets.push(newBasket);
    await writeJSON(DB_PATHS.BASKET, baskets);

    const isHost = role === 'host';
    const maxAge = isHost ? ADMIN_COOKIE_MAX_AGE : COOKIE_MAX_AGE;
    const token = jwt.sign({ id: newUser.id }, JWT_SECRET, { expiresIn: isHost ? '30m' : '10m' });

    res.cookie("session", token, {
        httpOnly: true,
        maxAge: maxAge,
        secure: false,
        sameSite: 'strict'
    });

    const { password: _, ...userWithoutPassword } = newUser;
    return res.status(201).json({ message: "registered", user: userWithoutPassword });
};

/**
 * Log in a user by verifying credentials.
 * Matches password with hashed entry and returns user profile.
 * Re-issues and sets the JWT session cookie.
 * 
 * @param {Request} req - Express request containing login and password in body.
 * @param {Response} res - Express response helper.
 * @returns {Promise<Response>} HTTP response with the logged-in user profile (excluding password).
 */
export const login = async (req: Request, res: Response) => {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ 
            message: "Validation failed", 
            errors: validation.error.flatten().fieldErrors 
        });
    }

    const { login, password } = validation.data;

    const users = await readJSON<User[]>(DB_PATHS.USERS);
    const user = users.find(u => u.login.toLowerCase() === login.toLowerCase());

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const isHost = user.role === 'host';
    const maxAge = isHost ? ADMIN_COOKIE_MAX_AGE : COOKIE_MAX_AGE;
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: isHost ? '30m' : '10m' });

    res.cookie("session", token, {
        httpOnly: true,
        maxAge: maxAge,
        secure: false,
        sameSite: 'strict'
    });

    const { password: _, ...userWithoutPassword } = user;
    return res.json({ message: "logged in", user: userWithoutPassword });
};

/**
 * Log out the currently authenticated user by clearing the session cookie.
 * 
 * @param {Request} req - Express request.
 * @param {Response} res - Express response helper.
 * @returns {Response} HTTP response indicating logout success.
 */
export const logout = (req: Request, res: Response) => {
    res.clearCookie("session");
    res.clearCookie("locale");
    return res.json({ message: "logged out" });
};

/**
 * Retrieves the current authenticated user's profile info.
 * Assumes authMiddleware has run and populated req.user.
 * 
 * @param {Request} req - Express request containing populated user info.
 * @param {Response} res - Express response helper.
 * @returns {Response} HTTP response with user profile.
 */
export const getMe = (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
    }
    const { password, ...userWithoutPassword } = req.user;
    return res.json(userWithoutPassword);
};

/**
 * Gets the current user locale from cookies. Defaults to 'ru'.
 * 
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @returns {Response} HTTP response with locale name.
 */
export const getLocale = (req: Request, res: Response) => {
    const locale = req.cookies.locale || 'ru';
    return res.json({ locale });
};

/**
 * Sets user locale cookie as a session cookie.
 * 
 * @param {Request} req - Express request with locale in body.
 * @param {Response} res - Express response.
 * @returns {Response} HTTP response indicating success.
 */
export const setLocale = (req: Request, res: Response) => {
    const { locale } = req.body;
    if (locale !== 'ru' && locale !== 'en') {
        return res.status(400).json({ message: "Invalid locale" });
    }
    
    // Set cookie without maxAge -> session cookie (wiped when browser is closed)
    res.cookie("locale", locale, {
        httpOnly: false, // Accessible from React to toggle locale easily
        secure: false,
        sameSite: 'strict'
    });
    
    return res.json({ locale });
};

