import { z } from 'zod';

export const medicineSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  generic_name: z.string().optional().nullable(),
  category_id: z.number().int().positive(),
  manufacturer: z.string().optional().nullable(),
  batch_number: z.string().optional().nullable(),
  expiry_date: z.string().min(1),
  purchase_price: z.number().min(0),
  selling_price: z.number().min(0),
  current_stock: z.number().int().min(0).default(0),
  reorder_level: z.number().int().min(0).default(10),
  prescription_required: z.boolean().default(false),
  status: z.enum(['active', 'inactive', 'discontinued']).default('active'),
});

export const medicineUpdateSchema = medicineSchema.partial();

export const medicineQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  categoryId: z.coerce.number().int().optional(),
  status: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});
