import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const DB_PATHS = {
  USERS: path.resolve(__dirname, '../../database/users.json'),
  PRODUCTS: path.resolve(__dirname, '../../database/products.json'),
  BASKET: path.resolve(__dirname, '../../database/basket.json'),
  DELIVERY: path.resolve(__dirname, '../../database/delivery.json'),
};

export const JWT_SECRET = process.env.JWT_SECRET || 'secret-jwt-key-2026-lshop';
export const PORT = process.env.PORT || 2301;
