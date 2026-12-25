import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

describe('Order API', () => {
  let token;
  let productId;
  let product;
  let shippingAddress;

  beforeEach(async () => {
    // User
    await request(app).post('/api/auth/register').send({
      name: 'Buyer',
      email: 'buyer@test.com',
      password: 'Buyer@1234',
    });
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'buyer@test.com', password: 'Buyer@1234' });
    token = login.body.accessToken;

    // Category + product
    const cat = await Category.create({ name: 'Books', slug: 'books' });
    product = await Product.create({
      name: 'Clean Code',
      slug: 'clean-code',
      description: 'A book about writing clean code',
      price: 899,
      categoryId: cat._id,
      stock: 5,
    });
    productId = product._id;

    shippingAddress = {
      name: 'Buyer',
      phone: '9999999999',
      line1: '123 Main St',
      city: 'Indore',
      state: 'MP',
      pincode: '452001',
    };
  });

  test('POST /api/orders — creates order with valid items', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: productId.toString(), qty: 2 }],
        shippingAddress,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.total).toBe(1798); // 899 * 2
    expect(res.body.data.status).toBe('pending');
  });

  test('POST /api/orders — rejects when stock insufficient', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: productId.toString(), qty: 100 }],
        shippingAddress,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/insufficient stock/i);
  });

  test('GET /api/orders/my — returns user orders', async () => {
    await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: productId.toString(), qty: 1 }],
        shippingAddress,
      });

    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('POST /api/orders — rejects empty cart', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [], shippingAddress });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/empty/i);
  });

  test('Orders require authentication', async () => {
    const res = await request(app).get('/api/orders/my');
    expect(res.status).toBe(401);
  });
});