import { z } from 'zod';

/**
 * Schema for creating a new item
 * Used by POST /items
 */
export const createItemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  isActive: z.boolean().optional(),
});
