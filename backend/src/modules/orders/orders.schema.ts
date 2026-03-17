import { z } from 'zod';

/**
 * Schema for creating a new order
 * Used by POST /orders
 */
export const createOrderSchema = z.object({
  customerId: z.uuid(),
  deliveryDate: z.iso.date(),
  items: z
    .array(
      z.object({
        itemId: z.uuid(),
        serviceId: z.uuid(),
        quantity: z.number().positive().refine(
          (val) => {
            // Check for max 2 decimal places to match database NUMERIC(10,2)
            const decimalPlaces = (val.toString().split('.')[1] || '').length;
            return decimalPlaces <= 2;
          },
          { message: 'Quantity can have at most 2 decimal places' }
        ),
      })
    )
    .min(1),
});
