import { db } from '../../config/db';
import { RawDashboardStats } from './dashboard.types';

/**
 * Dashboard Repository
 *
 * Responsibilities:
 * - Execute database queries for dashboard statistics
 * - Return raw data from database
 *
 * Does NOT:
 * - Contain business logic
 * - Calculate trends or transformations
 */

/**
 * Get aggregated dashboard statistics from database
 */
export async function getDashboardStatsRepo(params: {
  currentMonthStart: string;
  previousMonthStart: string;
  previousMonthEnd: string;
}): Promise<RawDashboardStats> {
  const { currentMonthStart, previousMonthStart, previousMonthEnd } = params;

  const query = `
    WITH current_month_orders AS (
      SELECT 
        COUNT(*)::int as total_orders,
        COUNT(*) FILTER (WHERE status NOT IN ('delivered', 'cancelled'))::int as pending_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $1
    ),
    previous_month_orders AS (
      SELECT 
        COUNT(*)::int as total_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $2 AND created_at <= $3
    ),
    customer_stats AS (
      SELECT
        COUNT(*)::int as total_customers,
        COUNT(*) FILTER (WHERE created_at >= $1)::int as current_month_customers,
        COUNT(*) FILTER (WHERE created_at >= $2 AND created_at <= $3)::int as previous_month_customers
      FROM customers
    ),
    all_orders AS (
      SELECT 
        COUNT(*)::int as total_all_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as total_all_revenue
      FROM orders
    )
    SELECT 
      cmo.total_orders as current_month_orders,
      cmo.pending_orders,
      cmo.revenue as current_month_revenue,
      pmo.total_orders as prev_month_orders,
      pmo.revenue as prev_month_revenue,
      cs.total_customers,
      cs.current_month_customers,
      cs.previous_month_customers,
      ao.total_all_orders,
      ao.total_all_revenue
    FROM current_month_orders cmo, previous_month_orders pmo, customer_stats cs, all_orders ao
  `;

  const result = await db.query(query, [
    currentMonthStart,
    previousMonthStart,
    previousMonthEnd,
  ]);

  return result.rows[0] as RawDashboardStats;
}

/**
 * Get recent orders with customer information
 */
export async function getRecentOrdersRepo(limit: number = 8) {
  const query = `
    SELECT 
      o.id,
      o.order_no AS "orderNumber",
      o.customer_id AS "customerId",
      o.status,
      o.payment_status AS "paymentStatus",
      o.total_amount AS "totalAmount",
      o.created_at AS "createdAt",
      c.name AS "customerName",
      c.phone AS "customerPhone"
    FROM orders o
    LEFT JOIN customers c ON c.id = o.customer_id
    ORDER BY o.created_at DESC
    LIMIT $1
  `;

  const result = await db.query(query, [limit]);
  return result.rows;
}
