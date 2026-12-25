import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(200),
    description: z.string().min(10).max(3000),
    price: z.coerce.number().min(0),
    compareAtPrice: z.coerce.number().min(0).optional(),
    categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category id'),
    stock: z.coerce.number().min(0).default(0),
    status: z.enum(['active', 'draft']).default('active'),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product id'),
  }),
  body: z.object({
    name: z.string().min(2).max(200).optional(),
    description: z.string().min(10).max(3000).optional(),
    price: z.coerce.number().min(0).optional(),
    compareAtPrice: z.coerce.number().min(0).optional(),
    categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
    stock: z.coerce.number().min(0).optional(),
    status: z.enum(['active', 'draft']).optional(),
  }),
});

export const listProductsSchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(50).default(12),
    search: z.string().optional(),
    category: z.string().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    sort: z
      .enum(['newest', 'price_asc', 'price_desc', 'name_asc', 'rating'])
      .default('newest'),
    status: z.enum(['active', 'draft']).optional(),
  }),
});