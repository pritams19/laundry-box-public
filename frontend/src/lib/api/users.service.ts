import apiClient from './client';
import { ApiResponse } from './types';

export interface User {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'staff';
  isActive: boolean;
  email?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateUserInput {
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'staff';
  email?: string;
  phoneNumber?: string;
  address?: string;
}

export interface UpdateUserProfileInput {
  name?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  isActive?: boolean;
}

export interface UpdateUserPasswordInput {
  newPassword: string;
}

export const usersService = {
  /**
   * Get all users
   */
  async getAll(): Promise<User[]> {
    const response = await apiClient.get<ApiResponse<User[]>>('/users');
    return response.data.data || [];
  },

  /**
   * Get user by ID
   */
  async getById(id: string): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
    if (!response.data.data) {
      throw new Error('User not found');
    }
    return response.data.data;
  },

  /**
   * Create new user
   */
  async create(data: CreateUserInput): Promise<User> {
    const response = await apiClient.post<ApiResponse<User>>('/users', data);
    if (!response.data.data) {
      throw new Error('Failed to create user');
    }
    return response.data.data;
  },

  /**
   * Update user profile
   */
  async updateProfile(id: string, data: UpdateUserProfileInput): Promise<User> {
    const response = await apiClient.patch<ApiResponse<User>>(`/users/${id}/profile`, data);
    if (!response.data.data) {
      throw new Error('Failed to update user');
    }
    return response.data.data;
  },

  /**
   * Update user password
   */
  async updatePassword(id: string, data: UpdateUserPasswordInput): Promise<void> {
    await apiClient.patch(`/users/${id}/password`, data);
  },

  /**
   * Delete user (soft delete)
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },
};
