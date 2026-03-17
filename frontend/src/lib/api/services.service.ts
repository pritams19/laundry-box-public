import apiClient from './client';
import { ApiResponse } from './types';

export interface Service {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceInput {
  code: string;
  name: string;
  description?: string;
}

export interface UpdateServiceInput {
  code?: string;
  name?: string;
  description?: string;
  isActive?: boolean;
}

export const servicesService = {
  /**
   * Get all services
   */
  async getAll(): Promise<Service[]> {
    const response = await apiClient.get<ApiResponse<Service[]>>('/services');
    return response.data.data || [];
  },

  /**
   * Get service by ID
   */
  async getById(id: string): Promise<Service> {
    const response = await apiClient.get<ApiResponse<Service>>(`/services/${id}`);
    if (!response.data.data) {
      throw new Error('Service not found');
    }
    return response.data.data;
  },

  /**
   * Create new service
   */
  async create(data: CreateServiceInput): Promise<Service> {
    const response = await apiClient.post<ApiResponse<Service>>('/services', data);
    if (!response.data.data) {
      throw new Error('Failed to create service');
    }
    return response.data.data;
  },

  /**
   * Update service
   */
  async update(id: string, data: UpdateServiceInput): Promise<Service> {
    const response = await apiClient.patch<ApiResponse<Service>>(`/services/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update service');
    }
    return response.data.data;
  },

  /**
   * Delete service
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/services/${id}`);
  },
};
