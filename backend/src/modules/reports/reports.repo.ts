import { db } from '../../config/db';

/**
 * Fetch raw daily order statistics from DB (read-only)
 */
export const getDailyOrdersRawStats = async (date: string) => {
  // 1. Total orders & total revenue
  const totalsResult = await db.query(
    `
    SELECT
      COUNT(*)::int AS total_orders,
      COALESCE(SUM(total_amount), 0)::float AS total_revenue
    FROM orders
    WHERE DATE(order_date) = $1
    `,
    [date]
  );

  // 2. Payment status breakdown
  const paymentStatusResult = await db.query(
    `
    SELECT
      payment_status,
      COUNT(*)::int AS count
    FROM orders
    WHERE DATE(order_date) = $1
    GROUP BY payment_status
    `,
    [date]
  );

  // 3. Order status breakdown
  const statusResult = await db.query(
    `
    SELECT
      status,
      COUNT(*)::int AS count
    FROM orders
    WHERE DATE(order_date) = $1
    GROUP BY status
    `,
    [date]
  );

  return {
    totals: totalsResult.rows[0],
    paymentStatus: paymentStatusResult.rows,
    status: statusResult.rows,
  };
};

/**
 * Paginated daily orders report (by date range)
 * Used for reports listing screens
 */
export const listDailyOrdersReport = async (params: {
  pagination: {
    limit: number;
    offset: number;
  };
  filters?: {
    fromDate?: string;
    toDate?: string;
  };
}): Promise<{ rows: any[]; total: number }> => {
  const { limit, offset } = params.pagination;
  const filters = params.filters ?? {};

  const whereClauses: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (filters.fromDate) {
    whereClauses.push(`DATE(order_date) >= $${idx++}`);
    values.push(filters.fromDate);
  }

  if (filters.toDate) {
    whereClauses.push(`DATE(order_date) <= $${idx++}`);
    values.push(filters.toDate);
  }

  const whereSQL =
    whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  /**
   * Count distinct days with orders
   */
  const countQuery = `
    SELECT COUNT(DISTINCT DATE(order_date))::int AS total
    FROM orders
    ${whereSQL}
  `;

  /**
   * Aggregate orders per day
   */
  const dataQuery = `
    SELECT
      DATE(order_date) AS date,
      COUNT(*)::int AS total_orders,
      COALESCE(SUM(total_amount), 0)::float AS total_revenue
    FROM orders
    ${whereSQL}
    GROUP BY DATE(order_date)
    ORDER BY DATE(order_date) DESC
    LIMIT $${idx++}
    OFFSET $${idx++}
  `;

  const countResult = await db.query(countQuery, values);
  const total = countResult.rows[0]?.total ?? 0;

  const dataResult = await db.query(dataQuery, [...values, limit, offset]);

  return {
    rows: dataResult.rows,
    total,
  };
};

/**
 * Get aggregated reports summary statistics
 */
export const getReportsSummaryRepo = async (params: {
  todayStart: string;
  weekStart: string;
  monthStart: string;
}): Promise<any> => {
  const { todayStart, weekStart, monthStart } = params;

  const query = `
    WITH today_orders AS (
      SELECT 
        COUNT(*)::int as count,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $1
    ),
    week_orders AS (
      SELECT 
        COUNT(*)::int as count,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $2
    ),
    month_orders AS (
      SELECT 
        COUNT(*)::int as count,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $3
    ),
    all_orders AS (
      SELECT 
        COUNT(*)::int as total_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as total_revenue,
        COUNT(*) FILTER (WHERE payment_status = 'paid')::int as paid_orders,
        COUNT(*) FILTER (WHERE payment_status = 'unpaid')::int as unpaid_orders
      FROM orders
    ),
    customer_count AS (
      SELECT COUNT(*)::int as total_customers
      FROM customers
    )
    SELECT 
      tod.count as today_orders,
      tod.revenue as today_revenue,
      wod.count as week_orders,
      wod.revenue as week_revenue,
      mod.count as month_orders,
      mod.revenue as month_revenue,
      ao.total_orders,
      ao.total_revenue,
      ao.paid_orders,
      ao.unpaid_orders,
      cc.total_customers
    FROM today_orders tod, week_orders wod, month_orders mod, all_orders ao, customer_count cc
  `;

  const result = await db.query(query, [todayStart, weekStart, monthStart]);
  return result.rows[0];
};
