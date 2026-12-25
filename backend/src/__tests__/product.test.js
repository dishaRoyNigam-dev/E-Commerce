import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

describe('Product API', () => {
  let adminToken;
  let categoryId;

  // Setup: create admin, category, sample product
  beforeEach(async () => {
    // Admin user
    await request(app).post('/api/auth/register').send({
      name: 'Admin',
      email: 'admin@test.com',
      password: 'Admin@1234',
    });
    await User.updateOne({ email: 'admin@test.com' }, { role: 'admin' });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'Admin@1234' });
    adminToken = adminLogin.body.accessToken;

    // Category
    const cat = await Category.create({
      name: 'Electronics',
      slug: 'electronics',
    });
    categoryId = cat._id;

    // Sample product
    await Product.create({
      name: 'Test Phone',
      slug: 'test-phone',
      description: 'A test product description',
      price: 9999,
      categoryId,
      stock: 10,
    });
  });

  test('GET /api/products — returns paginated list', async () => {
    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });

  test('GET /api/products?search=Phone — filters by search', async () => {
    const res = await request(app).get('/api/products?search=Phone');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('POST /api/products — admin can create product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('name', 'New Laptop')
      .field('description', 'A powerful laptop for developers')
      .field('price', '49999')
      .field('categoryId', categoryId.toString())
      .field('stock', '5');

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('New Laptop');
  });

  test('POST /api/products — non-admin gets 403', async () => {
    // Regular user
    await request(app).post('/api/auth/register').send({
      name: 'User',
      email: 'user@test.com',
      password: 'User@1234',
    });
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'User@1234' });

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .field('name', 'Hacked')
      .field('description', 'Should fail')
      .field('price', '100')
      .field('categoryId', categoryId.toString())
      .field('stock', '1');

    expect(res.status).toBe(403);
  });

  test('GET /api/products/:id — 404 for nonexistent', async () => {
    const fakeId = '000000000000000000000000';
    const res = await request(app).get(`/api/products/${fakeId}`);
    expect(res.status).toBe(404);
  });
});