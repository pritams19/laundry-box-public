import { z } from 'zod';

/**
 * Schema for recording a payment against an order
 * Used by POST /payments
 */
export const createPaymentSchema = z.object({
  orderId: z.uuid(),
  mode: z.enum(['cash', 'upi', 'card', 'other']),
});
