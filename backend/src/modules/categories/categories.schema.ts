import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional().nullable(),
});

export const categoryUpdateSchema = categorySchema.partial();

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});
