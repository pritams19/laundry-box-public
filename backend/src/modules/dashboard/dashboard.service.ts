import { DashboardStats, RecentOrder } from './dashboard.types';
import { getDashboardStatsRepo, getRecentOrdersRepo } from './dashboard.repo';

/**
 * Dashboard Service
 *
 * Responsibilities:
 * - Aggregate dashboard statistics from database
 * - Calculate month-over-month trends
 * - Transform raw data into dashboard format
 */

/**
 * Calculate percentage change and direction
 */
function calculateTrend(current: number, previous: number) {
  if (previous === 0) {
    return { value: current > 0 ? 100 : 0, isPositive: true };
  }
  const change = Math.round(((current - previous) / previous) * 100);
  return { value: Math.abs(change), isPositive: change >= 0 };
}

/**
 * Get dashboard statistics with trends
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  // Fetch aggregated statistics from repository
  const stats = await getDashboardStatsRepo({
    currentMonthStart: currentMonthStart.toISOString(),
    previousMonthStart: previousMonthStart.toISOString(),
    previousMonthEnd: previousMonthEnd.toISOString(),
  });

  // Fetch recent orders from repository
  const recentOrders = await getRecentOrdersRepo(8);

  return {
    stats: {
      totalOrders: stats.total_all_orders,
      pendingOrders: stats.pending_orders,
      totalRevenue: parseFloat(stats.total_all_revenue),
      totalCustomers: stats.total_customers,
    },
    trends: {
      orders: calculateTrend(stats.current_month_orders, stats.prev_month_orders),
      revenue: calculateTrend(
        parseFloat(stats.current_month_revenue),
        parseFloat(stats.prev_month_revenue)
      ),
      customers: calculateTrend(
        stats.current_month_customers,
        stats.previous_month_customers
      ),
    },
    recentOrders: recentOrders as RecentOrder[],
  };
}
