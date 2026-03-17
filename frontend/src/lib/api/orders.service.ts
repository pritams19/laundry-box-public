import apiClient from './client';
import { ApiResponse } from './types';
import { OrderStatus, PaymentStatus, PaymentMode } from '@/types/database';

export interface OrderItem {
  itemId: string;
  serviceId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  itemName?: string;
  serviceName?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMode?: PaymentMode;
  totalAmount: number;
  paidAmount?: number;
  deliveryDate?: string;
  items: OrderItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  // Optional fields from backend JOINs
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customer?: {
    id: string;
    name: string;
    phone: string;
    address?: string;
  };
}

export interface CreateOrderInput {
  customerId: string;
  items: Array<{
    itemId: string;
    serviceId: string;
    quantity: number;
  }>;
  deliveryDate: string; // ISO date string
}

export interface OrdersListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  customerId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface OrdersListResponse {
  data: Order[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const ordersService = {
  /**
   * Get all orders with optional pagination and filters
   */
  async getAll(params?: OrdersListParams): Promise<OrdersListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.paymentStatus) queryParams.append('paymentStatus', params.paymentStatus);
    if (params?.customerId) queryParams.append('customerId', params.customerId);
    if (params?.fromDate) queryParams.append('fromDate', params.fromDate);
    if (params?.toDate) queryParams.append('toDate', params.toDate);
    
    const url = queryParams.toString() ? `/orders?${queryParams.toString()}` : '/orders';
    const response = await apiClient.get<ApiResponse<Order[]> & { meta?: { page: number; limit: number; total: number; totalPages: number } }>(url);
    
    return {
      data: response.data.data || [],
      meta: response.data.meta || { page: 1, limit: 10, total: 0, totalPages: 0 }
    };
  },

  /**
   * Get order by ID
   */
  async getById(id: string): Promise<Order> {
    const response = await apiClient.get<ApiResponse<{ order: Order; items: OrderItem[] }>>(`/orders/${id}`);
    if (!response.data.data) {
      throw new Error('Order not found');
    }
    // Merge order with items
    const { order, items } = response.data.data;
    return { ...order, items };
  },

  /**
   * Create new order
   */
  async create(data: CreateOrderInput): Promise<Order> {
    const response = await apiClient.post<ApiResponse<Order>>('/orders', data);
    if (!response.data.data) {
      throw new Error('Failed to create order');
    }
    return response.data.data;
  },

  /**
   * Update order status
   */
  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const response = await apiClient.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status });
    if (!response.data.data) {
      throw new Error('Failed to update order status');
    }
    return response.data.data;
  },
};
