import apiClient, { tokenManager } from './client';
import { ApiResponse, LoginCredentials, AuthResponse } from './types';

/**
 * Auth Service
 * Handles authentication API calls to the backend
 */
export const authService = {
  /**
   * Login user with username and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials
    );
    
    if (response.data.success && response.data.data) {
      // Store token in localStorage
      tokenManager.setToken(response.data.data.accessToken);
      return response.data.data;
    }
    
    throw new Error(response.data.message || 'Login failed');
  },

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    try {
      // Call backend logout endpoint (requires token)
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Even if backend call fails, still clear local token
      console.error('Logout error:', error);
    } finally {
      // Always remove token locally
      tokenManager.removeToken();
    }
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return tokenManager.hasToken();
  },

  /**
   * Get current auth token
   */
  getToken(): string | null {
    return tokenManager.getToken();
  },
};
