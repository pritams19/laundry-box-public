import { z } from "zod";

/**
 * Schema for creating or updating pricing
 * Used by POST /pricing
 */
export const upsertPricingSchema = z.object({
  itemId: z.uuid(),
  serviceId: z.uuid(),
  price: z.number().min(0),
  isActive: z.boolean().optional(),
});
