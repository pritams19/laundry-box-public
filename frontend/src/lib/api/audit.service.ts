import apiClient from './client';
import { ApiResponse } from './types';

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown>;
  performedBy: string;
  performedByRole: string;
  createdAt: string;
  // Optional fields from backend JOIN
  performedByUsername?: string;
  performedByFullName?: string;
}

export interface AuditLogsListParams {
  page?: number;
  limit?: number;
  entityType?: string;
  entityId?: string;
  action?: string;
  performedBy?: string;
  fromDate?: string;
  toDate?: string;
}

export interface AuditLogsListResponse {
  data: AuditLog[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const auditService = {
  /**
   * Get all audit logs with optional pagination and filters
   */
  async getAll(params?: AuditLogsListParams): Promise<AuditLogsListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.entityType) queryParams.append('entityType', params.entityType);
    if (params?.entityId) queryParams.append('entityId', params.entityId);
    if (params?.action) queryParams.append('action', params.action);
    if (params?.performedBy) queryParams.append('performedBy', params.performedBy);
    if (params?.fromDate) queryParams.append('fromDate', params.fromDate);
    if (params?.toDate) queryParams.append('toDate', params.toDate);
    
    const url = queryParams.toString() ? `/audit-logs?${queryParams.toString()}` : '/audit-logs';
    const response = await apiClient.get<ApiResponse<AuditLog[]> & { meta?: { page: number; limit: number; total: number; totalPages: number } }>(url);
    
    return {
      data: response.data.data || [],
      meta: response.data.meta || { page: 1, limit: 10, total: 0, totalPages: 0 }
    };
  },
};
