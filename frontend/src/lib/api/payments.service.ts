import apiClient from './client';
import { ApiResponse } from './types';

export interface Payment {
  id: string;
  orderId: string;
  mode: 'cash' | 'card' | 'upi' | 'other';
  status: 'paid' | 'unpaid';
  paidAt?: string | null;
  recordedBy: string;
  createdAt: string;
}

export interface CreatePaymentInput {
  orderId: string;
  mode: 'cash' | 'upi' | 'card' | 'other';
}

export interface PaymentsSummary {
  stats: {
    totalOrders: number;
    paidOrders: number;
    unpaidOrders: number;
    totalRevenue: number;
    pendingAmount: number;
  };
  recentPayments: Array<{
    id: string;
    orderId: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    totalAmount: number;
    paymentStatus: string;
    paymentMode: string | null;
    paidAt: string | null;
    createdAt: string;
  }>;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const paymentsService = {
  /**
   * Get all payments for an order
   */
  async getByOrder(orderId: string): Promise<Payment[]> {
    const response = await apiClient.get<ApiResponse<Payment[]>>(`/payments?orderId=${orderId}`);
    return response.data.data || [];
  },

  /**
   * Record a new payment
   */
  async create(data: CreatePaymentInput): Promise<Payment> {
    const response = await apiClient.post<ApiResponse<Payment>>('/payments', data);
    if (!response.data.data) {
      throw new Error('Failed to record payment');
    }
    return response.data.data;
  },

  /**
   * Get payments summary with statistics
   */
  async getSummary(page: number = 1, limit: number = 50): Promise<PaymentsSummary> {
    const response = await apiClient.get<ApiResponse<PaymentsSummary>>(
      `/payments/summary?page=${page}&limit=${limit}`
    );
    if (!response.data.data) {
      throw new Error('Failed to fetch payments summary');
    }
    return response.data.data;
  },
};
