/**
 * Daily Orders Report
 * Represents aggregated order data for a specific date
 */

export interface DailyOrdersReport {
    date: string;
  
    totals: {
      totalOrders: number;
      totalRevenue: number;
      paidOrders: number;
      unpaidOrders: number;
    };
  
    byStatus: {
      received: number;
      processing: number;
      ready: number;
      delivered: number;
      cancelled: number;
    };
}

/**
 * Reports Summary
 * Aggregated statistics for different time periods
 */
export interface ReportsSummary {
  todayOrders: number;
  weekOrders: number;
  monthOrders: number;
  totalOrders: number;
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
  totalRevenue: number;
  totalCustomers: number;
  averageOrderValue: number;
  paidOrders: number;
  unpaidOrders: number;
}
