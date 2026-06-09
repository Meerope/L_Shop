import type { Request, Response, NextFunction } from "express";
import { readJSON } from "../../services/FileStorage.ts";
import type { User } from "../../constants/user.model.ts";
import { DB_PATHS, JWT_SECRET } from "../../config/db.config.ts";
import jwt from "jsonwebtoken";

interface JWTPayload {
    id: string;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.session;

    if (!token) {
        return res.status(401).json({ message: "Not authorized (no token)" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
        
        const users = await readJSON<User[]>(DB_PATHS.USERS);
        const user = users.find(u => u.id === decoded.id);

        if (!user) {
            return res.status(401).json({ message: "Invalid session (user not found)" });
        }

        req.user = user; 
        
        next();
    } catch (error) {
        return res.status(401).json({ message: "Not authorized (invalid token)" });
    }
}

export function requireRole(roles: ('user' | 'host' | 'manager')[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: "Not authorized (no session)" });
        }
        const userRole = req.user.role || 'user';
        if (!roles.includes(userRole)) {
            return res.status(403).json({ message: "Forbidden: insufficient permissions" });
        }
        next();
    };
}
