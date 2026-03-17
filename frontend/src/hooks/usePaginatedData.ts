import { useQuery } from '@tanstack/react-query';
import { customersService } from '@/lib/api/customers.service';
import { auditService } from '@/lib/api/audit.service';
import { paymentsService } from '@/lib/api/payments.service';
import { usersService } from '@/lib/api/users.service';

// Cache configuration
const STALE_TIME = 2 * 60 * 1000; // 2 minutes - data considered fresh
const CACHE_TIME = 10 * 60 * 1000; // 10 minutes - keep in cache

/**
 * Hook to fetch and cache paginated customers
 */
export const usePaginatedCustomers = (page: number, limit: number) => {
  return useQuery({
    queryKey: ['customers', 'paginated', page, limit],
    queryFn: () => customersService.getAll({ page, limit }),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
  });
};

/**
 * Hook to fetch and cache paginated audit logs
 */
export const usePaginatedAudit = (
  page: number,
  limit: number,
  filters: {
    action?: string;
    entityType?: string;
  }
) => {
  return useQuery({
    queryKey: ['audit', 'paginated', page, limit, filters],
    queryFn: () =>
      auditService.getAll({
        page,
        limit,
        action: filters.action !== 'all' ? filters.action : undefined,
        entityType: filters.entityType !== 'all' ? filters.entityType : undefined,
      }),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
  });
};

/**
 * Hook to fetch and cache paginated payments summary
 */
export const usePaginatedPayments = (page: number, limit: number) => {
  return useQuery({
    queryKey: ['payments', 'summary', page, limit],
    queryFn: () => paymentsService.getSummary(page, limit),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
  });
};

/**
 * Hook to fetch and cache all users (non-paginated)
 */
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
  });
};
