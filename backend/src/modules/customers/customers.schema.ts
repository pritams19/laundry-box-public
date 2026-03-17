import { z } from 'zod';

/**
 * Schema for creating a new customer
 * Used by POST /customers
 */
export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name is required'),
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number must be at most 15 digits'),
  address: z.string().optional(),
});

/**
 * Schema for updating a customer
 * Used by PATCH /customers/:id
 */
export const updateCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name cannot be empty').optional(),
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number must be at most 15 digits')
    .optional(),
  address: z.string().optional(),
}).refine(
  (data) => data.name !== undefined || data.phone !== undefined || data.address !== undefined,
  { message: 'At least one field must be provided for update' }
);
