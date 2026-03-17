/**
 * Pagination query parameters coming from request
 * (used in controllers / services)
 */
export interface PaginationQuery {
  page?: number;
  limit?: number;
}

/**
 * Normalized pagination values after parsing
 * (used internally after validation)
 */
export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

/**
 * Pagination metadata returned in API responses
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
