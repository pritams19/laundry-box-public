import { getDailyOrdersRawStats, listDailyOrdersReport, getReportsSummaryRepo } from './reports.repo';
import { DailyOrdersReport, ReportsSummary } from './reports.types';
import { PaginationQuery } from '../../shared/types/pagination.types';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination';

/**
 * Build Daily Orders Report from raw DB stats
 */
export const getDailyOrdersReport = async (
  date: string
): Promise<DailyOrdersReport> => {
  const rawStats = await getDailyOrdersRawStats(date);

  // Defaults to ensure missing statuses are zero-filled
  const byStatus = {
    received: 0,
    processing: 0,
    ready: 0,
    delivered: 0,
    cancelled: 0,
  };

  for (const row of rawStats.status) {
    const status = row.status as keyof typeof byStatus;
    if (status in byStatus) {
      byStatus[status] = row.count;
    }
  }

  let paidOrders = 0;
  let unpaidOrders = 0;

  for (const row of rawStats.paymentStatus) {
    if (row.payment_status === 'paid') {
      paidOrders = row.count;
    }
    if (row.payment_status === 'unpaid') {
      unpaidOrders = row.count;
    }
  }

  return {
    date,
    totals: {
      totalOrders: rawStats.totals.total_orders,
      totalRevenue: rawStats.totals.total_revenue,
      paidOrders,
      unpaidOrders,
    },
    byStatus,
  };
};

export const getDailyOrdersReportList = async (
  filters: { fromDate?: string; toDate?: string },
  query: PaginationQuery
): Promise<{
  data: { date: string; totalOrders: number; totalRevenue: number }[];
  meta: ReturnType<typeof buildPaginationMeta>;
}> => {
  const { page, limit, offset } = parsePagination(query.page, query.limit);

  const { rows, total } = await listDailyOrdersReport({
    filters,
    pagination: { limit, offset },
  });

  return {
    data: rows,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get reports summary statistics
 */
export const getReportsSummary = async (): Promise<ReportsSummary> => {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const stats = await getReportsSummaryRepo({
    todayStart: todayStart.toISOString(),
    weekStart: weekStart.toISOString(),
    monthStart: monthStart.toISOString(),
  });

  const averageOrderValue = stats.paid_orders > 0 
    ? parseFloat(stats.total_revenue) / stats.paid_orders 
    : 0;

  return {
    todayOrders: stats.today_orders,
    weekOrders: stats.week_orders,
    monthOrders: stats.month_orders,
    totalOrders: stats.total_orders,
    todayRevenue: parseFloat(stats.today_revenue),
    weekRevenue: parseFloat(stats.week_revenue),
    monthRevenue: parseFloat(stats.month_revenue),
    totalRevenue: parseFloat(stats.total_revenue),
    totalCustomers: stats.total_customers,
    averageOrderValue,
    paidOrders: stats.paid_orders,
    unpaidOrders: stats.unpaid_orders,
  };
};
