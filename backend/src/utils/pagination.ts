import { PaginationParams, PaginationMeta } from '../shared/types/pagination.types';

/**
 * Parse and normalize pagination query params
 */
export function parsePagination(
  page?: number,
  limit?: number
): PaginationParams {
  const safePage = Math.max(1, page ?? 1);
  const safeLimit = Math.min(100, Math.max(1, limit ?? 20));

  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
}

/**
 * Build pagination metadata for API responses
 */
export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
