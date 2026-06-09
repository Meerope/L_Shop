import request from 'supertest';
import { app } from '../src/server.ts';
import fs from 'fs/promises';
import { DB_PATHS } from '../src/config/db.config.ts';
import { Product } from '../src/constants/product.model.ts';
import { User } from '../src/constants/user.model.ts';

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
    
    // Seed products database
    const testProducts: Product[] = [
        {
            id: "1",
            title: "Test Product A",
            price: 50.00,
            description: "Product A description",
            category: "clothing",
            image: "imageA.jpg",
            rating: { rate: 4.0, count: 1 },
            available: true,
            tags: ["clothing", "summer"]
        },
        {
            id: "2",
            title: "Test Product B",
            price: 80.00,
            description: "Product B description",
            category: "electronics",
            image: "imageB.jpg",
            rating: { rate: 5.0, count: 1 },
            available: true,
            tags: ["electronics", "gadgets"]
        }
    ];
    await fs.writeFile(DB_PATHS.PRODUCTS, JSON.stringify(testProducts, null, 2), 'utf-8');
    
    // Clear users
    await fs.writeFile(DB_PATHS.USERS, '[]', 'utf-8');
});

afterAll(async () => {
    // Restore databases
    for (const [key, filePath] of Object.entries(DB_PATHS)) {
        if (backups[key]) {
            await fs.writeFile(filePath, backups[key], 'utf-8');
        }
    }
});

describe('Advanced Features Integration API Tests (Recommendations, Reviews, Host roles)', () => {
    let userCookie: string;
    let hostCookie: string;

    beforeAll(async () => {
        // Register & login a normal user
        await request(app)
            .post('/api/auth/register')
            .send({
                name: "Normal User",
                login: "normaluser",
                password: "password123",
                email: "user@example.com",
                phone: "+375292222222"
            });
        
        const loginRes = await request(app)
            .post('/api/auth/login')
            .send({ login: "normaluser", password: "password123" });
        
        userCookie = loginRes.headers['set-cookie'].find((c: string) => c.startsWith('session='));

        // Register & login a host user (login contains 'host' or 'admin')
        await request(app)
            .post('/api/auth/register')
            .send({
                name: "Host Admin",
                login: "host",
                password: "password123",
                email: "host@example.com",
                phone: "+375293333333"
            });

        const hostLoginRes = await request(app)
            .post('/api/auth/login')
            .send({ login: "host", password: "password123" });

        hostCookie = hostLoginRes.headers['set-cookie'].find((c: string) => c.startsWith('session='));
    });

    describe('Product Recommendations API', () => {
        it('should add tags to user recommendations list when liking a product', async () => {
            const res = await request(app)
                .post('/api/products/1/like')
                .set('Cookie', [userCookie]);
            
            expect(res.status).toBe(200);
            expect(res.body.message).toBe('product liked');
            expect(res.body.recommendedTags.some((rt: any) => rt.tag === 'clothing')).toBe(true);
        });

        it('should return liked tags floated to the top of catalog on get products request', async () => {
            const res = await request(app)
                .get('/api/products')
                .set('Cookie', [userCookie]);
            
            expect(res.status).toBe(200);
            // Product 1 has tags: ["clothing", "summer"], which we just liked.
            // It should be floated to the top and marked as recommended.
            expect(res.body[0].id).toBe("1");
            expect(res.body[0].isRecommended).toBe(true);
        });
    });

    describe('Product Reviews API', () => {
        it('should reject adding review if user is not logged in', async () => {
            const res = await request(app)
                .post('/api/products/1/reviews')
                .send({ text: "Awesome product!", rating: 5 });
            
            expect(res.status).toBe(401);
        });

        it('should allow authenticated user to add a review, and update average rating', async () => {
            const res = await request(app)
                .post('/api/products/1/reviews')
                .set('Cookie', [userCookie])
                .send({ text: "Nice quality!", rating: 5 });
            
            expect(res.status).toBe(201);
            expect(res.body.message).toBe('Review added');
            
            const product = res.body.product;
            expect(product.comments.length).toBe(1);
            expect(product.comments[0].text).toBe("Nice quality!");
            expect(product.comments[0].userName).toBe("Normal User");
            // Old rating: { rate: 4.0, count: 1 }
            // New rating: ((4.0 * 1) + 5) / 2 = 4.5
            expect(product.rating.rate).toBe(4.5);
            expect(product.rating.count).toBe(2);
        });
    });

    describe('Admin/Host Roles API Protection', () => {
        const newProductPayload = {
            title: "Host Created Tablet",
            price: 250.00,
            description: "Tablet made by host user",
            category: "electronics",
            image: "tablet.jpg",
            available: true,
            tags: ["electronics"]
        };

        it('should forbid normal user from creating a product', async () => {
            const res = await request(app)
                .post('/api/products')
                .set('Cookie', [userCookie])
                .send(newProductPayload);
            
            expect(res.status).toBe(403);
            expect(res.body.message).toContain('Forbidden');
        });

        it('should allow host user to create a new product', async () => {
            const res = await request(app)
                .post('/api/products')
                .set('Cookie', [hostCookie])
                .send(newProductPayload);
            
            expect(res.status).toBe(201);
            expect(res.body.title).toBe(newProductPayload.title);
            expect(res.body).toHaveProperty('id');
        });

        it('should allow host user to delete a product', async () => {
            // Delete product with ID "2"
            const res = await request(app)
                .delete('/api/products/2')
                .set('Cookie', [hostCookie]);
            
            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Product deleted successfully');
        });
    });
});
