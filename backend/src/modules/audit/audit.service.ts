import { PoolClient } from 'pg';
import { createAuditLog } from './audit.repo';
import { listAuditLogs } from './audit.repo';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination';
import { PaginationQuery } from '../../shared/types/pagination.types';
import { CreateAuditLogInput, AuditLog } from './audit.types';

/**
 * Records an audit log entry.
 * This function is intentionally thin:
 * - No business rules
 * - No validation
 * - No transactions
 *
 * Transaction control is owned by the caller (e.g. OrdersService).
 */
export const recordAuditLog = async (
  input: CreateAuditLogInput,
  client?: PoolClient
): Promise<AuditLog> => {
  return createAuditLog(input, client);
};

/**
 * List audit logs with pagination and optional filters
 */
export const listAuditLogsService = async (
  query: PaginationQuery & {
    entityType?: string;
    entityId?: string;
    action?: string;
    performedBy?: string;
    fromDate?: string;
    toDate?: string;
  }
) => {
  const pagination = parsePagination(query.page, query.limit);

  const { rows, total } = await listAuditLogs({
    pagination,
    filters: {
      entityType: query.entityType,
      entityId: query.entityId,
      action: query.action,
      performedBy: query.performedBy,
      fromDate: query.fromDate,
      toDate: query.toDate,
    },
  });

  const meta = buildPaginationMeta(
    pagination.page,
    pagination.limit,
    total
  );

  return {
    data: rows,
    meta,
  };
};
