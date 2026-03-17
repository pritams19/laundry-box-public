import apiClient from './client';
import { ApiResponse } from './types';

export interface Item {
  id: string;
  name: string;
  description?: string;
  category?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemInput {
  name: string;
  description?: string;
  category?: string;
}

export interface UpdateItemInput {
  name?: string;
  description?: string;
  category?: string;
  isActive?: boolean;
}

export const itemsService = {
  /**
   * Get all items
   */
  async getAll(): Promise<Item[]> {
    const response = await apiClient.get<ApiResponse<Item[]>>('/items');
    return response.data.data || [];
  },

  /**
   * Get item by ID
   */
  async getById(id: string): Promise<Item> {
    const response = await apiClient.get<ApiResponse<Item>>(`/items/${id}`);
    if (!response.data.data) {
      throw new Error('Item not found');
    }
    return response.data.data;
  },

  /**
   * Create new item
   */
  async create(data: CreateItemInput): Promise<Item> {
    const response = await apiClient.post<ApiResponse<Item>>('/items', data);
    if (!response.data.data) {
      throw new Error('Failed to create item');
    }
    return response.data.data;
  },

  /**
   * Update item
   */
  async update(id: string, data: UpdateItemInput): Promise<Item> {
    const response = await apiClient.patch<ApiResponse<Item>>(`/items/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update item');
    }
    return response.data.data;
  },

  /**
   * Delete item
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/items/${id}`);
  },
};
