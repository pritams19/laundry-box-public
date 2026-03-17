import apiClient from './client';
import { ApiResponse, PaginatedResponse } from './types';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  createdAt: string;
}

export interface CreateCustomerInput {
  name: string;
  phone: string;
  address?: string;
}

export interface UpdateCustomerInput {
  name?: string;
  phone?: string;
  address?: string;
}

export interface CustomersListParams {
  page?: number;
  limit?: number;
}

export interface CustomersListResponse {
  data: Customer[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const customersService = {
  /**
   * Get all customers with optional pagination
   */
  async getAll(params?: CustomersListParams): Promise<CustomersListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const url = queryParams.toString() ? `/customers?${queryParams.toString()}` : '/customers';
    const response = await apiClient.get<ApiResponse<Customer[]> & { meta?: { page: number; limit: number; total: number; totalPages: number } }>(url);
    
    return {
      data: response.data.data || [],
      meta: response.data.meta || { page: 1, limit: 10, total: 0, totalPages: 0 }
    };
  },

  /**
   * Get customer by ID
   */
  async getById(id: string): Promise<Customer> {
    const response = await apiClient.get<ApiResponse<Customer>>(`/customers/${id}`);
    if (!response.data.data) {
      throw new Error('Customer not found');
    }
    return response.data.data;
  },

  /**
   * Create new customer
   */
  async create(data: CreateCustomerInput): Promise<Customer> {
    const response = await apiClient.post<ApiResponse<Customer>>('/customers', data);
    if (!response.data.data) {
      throw new Error('Failed to create customer');
    }
    return response.data.data;
  },

  /**
   * Update customer by ID
   */
  async update(id: string, data: UpdateCustomerInput): Promise<Customer> {
    const response = await apiClient.patch<ApiResponse<Customer>>(`/customers/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update customer');
    }
    return response.data.data;
  },
};
