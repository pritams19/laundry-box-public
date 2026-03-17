import { z } from 'zod';

/**
 * Schema for creating a new service
 * Used by POST /services
 */
export const createServiceSchema = z.object({
  code: z.string().min(1, 'Service code is required'),
  name: z.string().min(1, 'Service name is required'),
  isActive: z.boolean().optional(),
});
