import apiClient from './client';
import { ApiResponse } from './types';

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

export const reportsService = {
  /**
   * Get aggregated reports summary
   */
  async getSummary(): Promise<ReportsSummary> {
    const response = await apiClient.get<ApiResponse<ReportsSummary>>('/reports/summary');
    if (!response.data.data) {
      throw new Error('Failed to fetch reports summary');
    }
    return response.data.data;
  },
};
