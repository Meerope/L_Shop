import request from 'supertest';
import { app } from '../src/server.ts';
import fs from 'fs/promises';
import { DB_PATHS } from '../src/config/db.config.ts';
import { User } from '../src/constants/user.model.ts';
import { Product } from '../src/constants/product.model.ts';

let backups: Record<string, string> = {};

beforeAll(async () => {
    // Backup databases
    for (const [key, filePath] of Object.entries(DB_PATHS)) {
        try {
            backups[key] = await fs.readFile(filePath, 'utf-8');
        } catch {
            backups[key] = '[]';
        }
    }
    
    // Seed products with at least one product for testing
    const testProducts: Product[] = [
        {
            id: "1",
            title: "Test Laptop",
            price: 999.99,
            description: "Cool laptop for testing",
            category: "electronics",
            image: "https://placehold.co/200",
            rating: { rate: 4.5, count: 2 },
            available: true,
            tags: ["electronics"]
        }
    ];
    await fs.writeFile(DB_PATHS.PRODUCTS, JSON.stringify(testProducts, null, 2), 'utf-8');
    // Clear databases for test runs
    await fs.writeFile(DB_PATHS.USERS, '[]', 'utf-8');
    await fs.writeFile(DB_PATHS.BASKET, '[]', 'utf-8');
});

afterAll(async () => {
    // Restore databases
    for (const [key, filePath] of Object.entries(DB_PATHS)) {
        if (backups[key]) {
            await fs.writeFile(filePath, backups[key], 'utf-8');
        }
    }
});

describe('Auth & Basket Integration API Tests', () => {
    let sessionCookie: string;

    const testUser = {
        name: "Test Developer",
        login: "testdev",
        password: "password123",
        email: "testdev@example.com",
        phone: "+375291234567"
    };

    it('should register a new user successfully', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser);
        
        expect(res.status).toBe(201);
        expect(res.body.message).toBe('registered');
        expect(res.body.user).toHaveProperty('id');
        expect(res.body.user.login).toBe(testUser.login);
    });

    it('should login the registered user and return a session cookie', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                login: testUser.login,
                password: testUser.password
            });
        
        expect(res.status).toBe(200);
        expect(res.body.message).toBe('logged in');
        
        const cookies = res.headers['set-cookie'];
        expect(cookies).toBeDefined();
        sessionCookie = cookies.find((c: string) => c.startsWith('session='));
        expect(sessionCookie).toBeDefined();
    });

    it('should fetch the profile of currently logged-in user', async () => {
        const res = await request(app)
            .get('/api/auth/me')
            .set('Cookie', [sessionCookie]);
        
        expect(res.status).toBe(200);
        expect(res.body.login).toBe(testUser.login);
        expect(res.body.name).toBe(testUser.name);
    });

    it('should fetch the user basket and return empty list initially', async () => {
        const res = await request(app)
            .get('/api/basket')
            .set('Cookie', [sessionCookie]);
        
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it('should add a product to the user basket', async () => {
        const res = await request(app)
            .post('/api/basket/add')
            .set('Cookie', [sessionCookie])
            .send({ productId: "1" });
        
        expect(res.status).toBe(200);
        expect(res.body.length).toBe(1);
        expect(res.body[0].product.id).toBe("1");
        expect(res.body[0].count).toBe(1);
    });

    it('should decrement product count in the basket', async () => {
        const res = await request(app)
            .post('/api/basket/remove')
            .set('Cookie', [sessionCookie])
            .send({ productId: "1" });
        
        expect(res.status).toBe(200);
        // Count was 1, after remove it should be deleted from basket (empty list)
        expect(res.body).toEqual([]);
    });

    it('should delete product from basket entirely', async () => {
        // Add product again
        await request(app)
            .post('/api/basket/add')
            .set('Cookie', [sessionCookie])
            .send({ productId: "1" });

        const res = await request(app)
            .post('/api/basket/delete')
            .set('Cookie', [sessionCookie])
            .send({ productId: "1" });
        
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it('should logout the user and clear session cookie', async () => {
        const res = await request(app)
            .post('/api/auth/logout');
        
        expect(res.status).toBe(200);
        expect(res.body.message).toBe('logged out');
    });
});
