/**
 * Dashboard Module – Type Definitions
 */

/**
 * Raw statistics from database (used internally by repository)
 */
export interface RawDashboardStats {
  current_month_orders: number;
  pending_orders: number;
  current_month_revenue: string;
  prev_month_orders: number;
  prev_month_revenue: string;
  total_customers: number;
  current_month_customers: number;
  previous_month_customers: number;
  total_all_orders: number;
  total_all_revenue: string;
}

/**
 * Dashboard statistics response
 */
export interface DashboardStats {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    totalCustomers: number;
  };
  trends: {
    orders: {
      value: number;
      isPositive: boolean;
    };
    revenue: {
      value: number;
      isPositive: boolean;
    };
    customers: {
      value: number;
      isPositive: boolean;
    };
  };
  recentOrders: RecentOrder[];
}

/**
 * Recent order summary for dashboard
 */
export interface RecentOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
}
