import { z } from 'zod';

export const saleItemSchema = z.object({
  medicine_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

export const createSaleSchema = z.object({
  customer_id: z.number().int().positive().optional().nullable(),
  items: z.array(saleItemSchema).min(1),
});

export const saleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
