import apiClient from './client';
import { ApiResponse } from './types';
import { OrderStatus, PaymentStatus } from '@/types/database';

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
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerId: string;
    customerName?: string;
    customerPhone?: string;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    totalAmount: number;
    createdAt: string;
  }>;
}

export const dashboardService = {
  /**
   * Get aggregated dashboard statistics
   */
  async getStats(): Promise<DashboardStats> {
    const response = await apiClient.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    if (!response.data.data) {
      throw new Error('Failed to fetch dashboard stats');
    }
    return response.data.data;
  },
};
