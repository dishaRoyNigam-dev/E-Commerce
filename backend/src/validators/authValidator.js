import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email().transform((v) => v.toLowerCase().trim()),
    password: z.string().min(6, 'Min 6 chars'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email().transform((v) => v.toLowerCase().trim()),
    password: z.string().min(1),
  }),
});