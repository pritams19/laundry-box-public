import apiClient from './client';
import { ApiResponse } from './types';

export interface Pricing {
  id: string;
  itemId: string;
  serviceId: string;
  price: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreatePricingInput {
  itemId: string;
  serviceId: string;
  price: number;
}

export const pricingService = {
  /**
   * Get all pricing entries
   */
  async getAll(): Promise<Pricing[]> {
    const response = await apiClient.get<ApiResponse<Pricing[]>>('/pricing');
    return response.data.data || [];
  },

  /**
   * Create new pricing entry
   */
  async create(data: CreatePricingInput): Promise<Pricing> {
    const response = await apiClient.post<ApiResponse<Pricing>>('/pricing', data);
    if (!response.data.data) {
      throw new Error('Failed to create pricing');
    }
    return response.data.data;
  },

  /**
   * Delete pricing entry (hard delete)
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/pricing/${id}`);
  },
};
