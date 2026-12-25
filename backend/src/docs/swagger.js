import swaggerJsdoc from 'swagger-jsdoc';
import env from '../config/env.js';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ShopHub E-commerce API',
      version: '1.0.0',
      description: 'REST API for ShopHub — products, orders, payments, reviews',
    },
    servers: [
      { url: `http://localhost:${env.PORT}/api`, description: 'Development' },
      { url: 'https://your-backend.onrender.com/api', description: 'Production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            stock: { type: 'number' },
            categoryId: { type: 'string' },
            images: { type: 'array', items: { type: 'object' } },
            ratingsAvg: { type: 'number' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            items: { type: 'array' },
            total: { type: 'number' },
            status: { type: 'string' },
            paymentStatus: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/docs/*.yaml', './src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;