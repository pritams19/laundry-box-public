import { PoolClient } from 'pg';
import { db } from '../../config/db';
import { CreateAuditLogInput, AuditLog } from './audit.types';
import { PaginationParams } from '../../shared/types/pagination.types';

/**
 * Inserts a new audit log entry.
 * Accepts an optional PoolClient for transactional safety.
 */
export const createAuditLog = async (
  input: CreateAuditLogInput,
  client?: PoolClient
): Promise<AuditLog> => {
  const executor = client ?? db;

  const query = `
    INSERT INTO audit_logs (
      entity_type,
      entity_id,
      action,
      before_state,
      after_state,
      performed_by,
      performed_by_role
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING
      id,
      entity_type AS "entityType",
      entity_id AS "entityId",
      action,
      before_state AS "beforeState",
      after_state AS "afterState",
      performed_by AS "performedBy",
      performed_by_role AS "performedByRole",
      created_at AS "createdAt";
  `;

  const values = [
    input.entityType,
    input.entityId,
    input.action,
    input.beforeState,
    input.afterState,
    input.performedBy,
    input.performedByRole,
  ];

  const { rows } = await executor.query(query, values);
  return rows[0];
};

/**
 * List audit logs with pagination and optional filters
 */
export const listAuditLogs = async (params: {
  pagination: PaginationParams;
  filters?: {
    entityType?: string;
    entityId?: string;
    action?: string;
    performedBy?: string;
    fromDate?: string;
    toDate?: string;
  };
}): Promise<{ rows: AuditLog[]; total: number }> => {
  const { limit, offset } = params.pagination;
  const filters = params.filters ?? {};

  const whereClauses: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (filters.entityType) {
    whereClauses.push(`a.entity_type = $${idx++}`);
    values.push(filters.entityType);
  }

  if (filters.entityId) {
    whereClauses.push(`a.entity_id = $${idx++}`);
    values.push(filters.entityId);
  }

  if (filters.action) {
    whereClauses.push(`a.action = $${idx++}`);
    values.push(filters.action);
  }

  if (filters.performedBy) {
    whereClauses.push(`a.performed_by = $${idx++}`);
    values.push(filters.performedBy);
  }

  if (filters.fromDate) {
    whereClauses.push(`a.created_at >= $${idx++}`);
    values.push(filters.fromDate);
  }

  if (filters.toDate) {
    whereClauses.push(`a.created_at <= $${idx++}`);
    values.push(filters.toDate);
  }

  const whereSQL =
    whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM audit_logs a
    ${whereSQL}
  `;

  const dataQuery = `
    SELECT
      a.id,
      a.entity_type AS "entityType",
      a.entity_id AS "entityId",
      a.action,
      a.before_state AS "beforeState",
      a.after_state AS "afterState",
      a.performed_by AS "performedBy",
      a.performed_by_role AS "performedByRole",
      a.created_at AS "createdAt",
      u.username AS "performedByUsername",
      u.name AS "performedByFullName"
    FROM audit_logs a
    LEFT JOIN users u ON u.id = a.performed_by
    ${whereSQL}
    ORDER BY a.created_at DESC
    LIMIT $${idx++}
    OFFSET $${idx++}
  `;

  const countResult = await db.query(countQuery, values);
  const total = countResult.rows[0]?.total ?? 0;

  const dataResult = await db.query(dataQuery, [...values, limit, offset]);

  return {
    rows: dataResult.rows as AuditLog[],
    total,
  };
};
