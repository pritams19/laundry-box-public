import { PoolClient } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../config/db';
import { Payment, CreatePaymentInput } from './payments.types';
import { PaymentStatus } from '../../shared/enums/payment-status.enum';

/**
 * Create a new payment record (transactional)
 */
export async function createPaymentRepo(
  client: PoolClient,
  input: CreatePaymentInput,
  recordedBy: string
): Promise<Payment> {
  const id = uuidv4();
  const createdAt = new Date().toISOString();
  const paidAt = createdAt;

  const query = `
    INSERT INTO payments (
      id,
      order_id,
      mode,
      status,
      paid_at,
      recorded_by,
      created_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING
      id,
      order_id AS "orderId",
      mode,
      status,
      paid_at AS "paidAt",
      recorded_by AS "recordedBy",
      created_at AS "createdAt"
  `;

  const result = await client.query(query, [
    id,
    input.orderId,
    input.mode,
    PaymentStatus.PAID,
    paidAt,
    recordedBy,
    createdAt,
  ]);

  return result.rows[0];
}

/**
 * List payments for a given order
 */
export async function listPaymentsByOrderRepo(
  orderId: string
): Promise<Payment[]> {
  const query = `
    SELECT
      id,
      order_id AS "orderId",
      mode,
      status,
      paid_at AS "paidAt",
      recorded_by AS "recordedBy",
      created_at AS "createdAt"
    FROM payments
    WHERE order_id = $1
    ORDER BY created_at ASC
  `;

  const result = await db.query(query, [orderId]);
  return result.rows;
}

/**
 * Get payments summary with statistics and recent activity
 */
export async function getPaymentsSummaryRepo(page: number = 1, limit: number = 50) {
  const offset = (page - 1) * limit;

  // Get statistics
  const statsQuery = `
    SELECT
      COUNT(*)::int as total_orders,
      COUNT(*) FILTER (WHERE payment_status = 'paid')::int as paid_orders,
      COUNT(*) FILTER (WHERE payment_status = 'unpaid')::int as unpaid_orders,
      COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as total_revenue,
      COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'unpaid'), 0) as pending_amount
    FROM orders
  `;

  // Get total count for pagination
  const countQuery = `SELECT COUNT(*)::int as total FROM orders`;

  // Get recent payment activity (orders with payment info)
  const recentQuery = `
    SELECT
      o.id,
      o.order_no AS "orderNumber",
      o.total_amount AS "totalAmount",
      o.payment_status AS "paymentStatus",
      o.created_at AS "createdAt",
      c.name AS "customerName",
      c.phone AS "customerPhone",
      p.mode AS "paymentMode",
      p.paid_at AS "paidAt"
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    LEFT JOIN payments p ON o.id = p.order_id
    ORDER BY o.created_at DESC
    LIMIT $1 OFFSET $2
  `;

  const [statsResult, countResult, recentResult] = await Promise.all([
    db.query(statsQuery),
    db.query(countQuery),
    db.query(recentQuery, [limit, offset]),
  ]);

  const total = countResult.rows[0].total;
  const totalPages = Math.ceil(total / limit);

  return {
    stats: {
      totalOrders: statsResult.rows[0].total_orders,
      paidOrders: statsResult.rows[0].paid_orders,
      unpaidOrders: statsResult.rows[0].unpaid_orders,
      totalRevenue: Number(statsResult.rows[0].total_revenue),
      pendingAmount: Number(statsResult.rows[0].pending_amount),
    },
    recentPayments: recentResult.rows.map((row: any) => ({
      id: row.id,
      orderId: row.id,
      orderNumber: row.orderNumber,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      totalAmount: Number(row.totalAmount),
      paymentStatus: row.paymentStatus,
      paymentMode: row.paymentMode,
      paidAt: row.paidAt,
      createdAt: row.createdAt,
    })),
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}
