import { db } from "../../config/db";
import { CreatePaymentInput, Payment } from "./payments.types";
import { createPaymentRepo, listPaymentsByOrderRepo, getPaymentsSummaryRepo } from './payments.repo';
import { getOrderById } from "../orders/orders.service";
import { PaymentStatus } from "../../shared/enums/payment-status.enum";
import {
  OrderAlreadyPaidError,
  OrderNotFoundForPaymentError,
} from "../../shared/errors/payments.errors";
import { Order } from "../orders/orders.types";
import { recordAuditLog } from "../audit/audit.service";

/**
 * Record a payment for an order.
 * - Transactional
 * - Simple payment model (no partial payments)
 * - Updates order payment_status to PAID
 */
export async function recordPayment(
  input: CreatePaymentInput,
  recordedBy: string,
  recordedByRole: string
): Promise<Payment> {
  const client = await db.getClient();

  try {
    await client.query("BEGIN");

    // Ensure order exists
    let orderRecord: Order;
    try {
      const result = await getOrderById(input.orderId);
      if (!result.order) {
        throw new OrderNotFoundForPaymentError();
      }
      orderRecord = result.order;
    } catch (err: any) {
      // Normalize not-found to a payment-domain error
      if (err instanceof OrderNotFoundForPaymentError) {
        throw err;
      }
      throw new OrderNotFoundForPaymentError();
    }

    if (orderRecord.paymentStatus === PaymentStatus.PAID) {
      throw new OrderAlreadyPaidError();
    }

    // Create payment record
    const payment = await createPaymentRepo(client, input, recordedBy);

    // Update order payment status (simple payment model)
    const newPaymentStatus = PaymentStatus.PAID;

    await client.query(
      `
      UPDATE orders
      SET payment_status = $1,
          updated_at = NOW(),
          updated_by = $2
      WHERE id = $3
      `,
      [newPaymentStatus, recordedBy, input.orderId]
    );

    await recordAuditLog(
      {
        entityType: "payment",
        entityId: payment.id,
        action: "payment_recorded",
        beforeState: {
          paymentStatus: orderRecord.paymentStatus,
        },
        afterState: {
          paymentStatus: newPaymentStatus,
          paymentMode: payment.mode,
        },
        performedBy: recordedBy,
        performedByRole: recordedByRole,
      },
      client
    );

    await client.query("COMMIT");
    return payment;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * List payments for an order
 */
export async function listPaymentsByOrder(orderId: string): Promise<Payment[]> {
  return listPaymentsByOrderRepo(orderId);
}

/**
 * Get payments summary with statistics
 */
export async function getPaymentsSummary(page?: number, limit?: number) {
  return getPaymentsSummaryRepo(page, limit);
}
