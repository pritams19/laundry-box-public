import { db } from '../../config/db';
import { Order, OrderItem } from './orders.types';
import { PaginationParams } from '../../shared/types/pagination.types';

/**
 * Orders Repository
 *
 * Responsibilities:
 * - Persist order aggregate using DB transactions
 * - Translate between domain objects and database schema
 *
 * Does NOT:
 * - Contain business rules
 * - Decide order lifecycle transitions
 */

export async function createOrderRepo(
  params: {
    order: Order;
    items: OrderItem[];
  },
  client?: { query: (text: string, params?: any[]) => Promise<any> }
): Promise<void> {
  const executor = client ?? db;

  const insertOrderQuery = `
    INSERT INTO orders (
      id,
      order_no,
      customer_id,
      status,
      payment_status,
      delivery_date,
      total_amount,
      created_by
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
  `;

  const {
    id,
    orderNumber,
    customerId,
    status,
    paymentStatus,
    deliveryDate,
    totalAmount,
    createdBy,
  } = params.order;

  await executor.query(insertOrderQuery, [
    id,
    orderNumber,
    customerId,
    status,
    paymentStatus,
    deliveryDate ?? null,
    totalAmount,
    createdBy,
  ]);

  const insertItemQuery = `
    INSERT INTO order_items (
      id,
      order_id,
      service_id,
      item_id,
      quantity,
      unit_price,
      line_total
    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
  `;

  for (const item of params.items) {
    await executor.query(insertItemQuery, [
      item.id,
      params.order.id,
      item.serviceId,
      item.itemId,
      item.quantity,
      item.unitPrice,
      item.lineTotal,
    ]);
  }
}

export async function findOrderByIdRepo(orderId: string): Promise<{
  order: Order | null;
  items: OrderItem[];
}> {
  const orderQuery = `
    SELECT
      o.id,
      o.order_no AS "orderNumber",
      o.customer_id AS "customerId",
      o.status,
      o.payment_status AS "paymentStatus",
      o.delivery_date AS "deliveryDate",
      o.total_amount AS "totalAmount",
      o.created_by AS "createdBy",
      o.created_at AS "createdAt",
      c.name AS "customerName",
      c.phone AS "customerPhone",
      c.address AS "customerAddress",
      p.mode AS "paymentMode"
    FROM orders o
    LEFT JOIN customers c ON c.id = o.customer_id
    LEFT JOIN payments p ON p.order_id = o.id
    WHERE o.id = $1
  `;

  const itemsQuery = `
    SELECT
      oi.id,
      oi.service_id AS "serviceId",
      oi.item_id AS "itemId",
      oi.quantity AS "quantity",
      oi.unit_price AS "unitPrice",
      oi.line_total AS "lineTotal",
      i.name AS "itemName",
      s.name AS "serviceName"
    FROM order_items oi
    LEFT JOIN item_catalog i ON i.id = oi.item_id
    LEFT JOIN service_catalog s ON s.id = oi.service_id
    WHERE oi.order_id = $1
  `;

  const orderResult = await db.query(orderQuery, [orderId]);

  if (orderResult.rowCount === 0) {
    return { order: null, items: [] };
  }

  const itemsResult = await db.query(itemsQuery, [orderId]);

  return {
    order: orderResult.rows[0] as Order,
    items: itemsResult.rows as OrderItem[],
  };
}

/**
 * Find order by order number (for public invoice access)
 */
export async function findOrderByOrderNumberRepo(orderNumber: string): Promise<{
  order: Order | null;
  items: OrderItem[];
}> {
  const orderQuery = `
    SELECT
      o.id,
      o.order_no AS "orderNumber",
      o.customer_id AS "customerId",
      o.status,
      o.payment_status AS "paymentStatus",
      o.delivery_date AS "deliveryDate",
      o.total_amount AS "totalAmount",
      o.created_by AS "createdBy",
      o.created_at AS "createdAt",
      c.name AS "customerName",
      c.phone AS "customerPhone",
      c.address AS "customerAddress",
      p.mode AS "paymentMode"
    FROM orders o
    LEFT JOIN customers c ON c.id = o.customer_id
    LEFT JOIN payments p ON p.order_id = o.id
    WHERE o.order_no = $1
  `;

  const orderResult = await db.query(orderQuery, [orderNumber]);

  if (orderResult.rowCount === 0) {
    return { order: null, items: [] };
  }

  const itemsQuery = `
    SELECT
      oi.id,
      oi.service_id AS "serviceId",
      oi.item_id AS "itemId",
      oi.quantity AS "quantity",
      oi.unit_price AS "unitPrice",
      oi.line_total AS "lineTotal",
      i.name AS "itemName",
      s.name AS "serviceName"
    FROM order_items oi
    LEFT JOIN item_catalog i ON i.id = oi.item_id
    LEFT JOIN service_catalog s ON s.id = oi.service_id
    WHERE oi.order_id = $1
  `;

  const itemsResult = await db.query(itemsQuery, [orderResult.rows[0].id]);

  return {
    order: orderResult.rows[0] as Order,
    items: itemsResult.rows as OrderItem[],
  };
}

/**
 * List orders with pagination and optional filters
 */
export async function listOrdersRepo(params: {
  pagination: PaginationParams;
  filters?: {
    status?: string;
    paymentStatus?: string;
    customerId?: string;
    fromDate?: string;
    toDate?: string;
  };
}): Promise<{ rows: Order[]; total: number }> {
  const { page, limit, offset } = params.pagination;
  const filters = params.filters ?? {};

  const whereClauses: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (filters.status) {
    whereClauses.push(`o.status = $${idx++}`);
    values.push(filters.status);
  }

  if (filters.paymentStatus) {
    whereClauses.push(`o.payment_status = $${idx++}`);
    values.push(filters.paymentStatus);
  }

  if (filters.customerId) {
    whereClauses.push(`o.customer_id = $${idx++}`);
    values.push(filters.customerId);
  }

  if (filters.fromDate) {
    whereClauses.push(`o.created_at >= $${idx++}`);
    values.push(filters.fromDate);
  }

  if (filters.toDate) {
    whereClauses.push(`o.created_at <= $${idx++}`);
    values.push(filters.toDate);
  }

  const whereSQL =
    whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM orders o
    ${whereSQL}
  `;

  const dataQuery = `
    SELECT
      o.id,
      o.order_no AS "orderNumber",
      o.customer_id AS "customerId",
      o.status,
      o.payment_status AS "paymentStatus",
      o.delivery_date AS "deliveryDate",
      o.total_amount AS "totalAmount",
      o.created_by AS "createdBy",
      o.created_at AS "createdAt",
      c.name AS "customerName",
      c.phone AS "customerPhone",
      c.address AS "customerAddress",
      p.mode AS "paymentMode"
    FROM orders o
    LEFT JOIN customers c ON c.id = o.customer_id
    LEFT JOIN payments p ON p.order_id = o.id
    ${whereSQL}
    ORDER BY o.created_at DESC
    LIMIT $${idx++}
    OFFSET $${idx++}
  `;

  const countResult = await db.query(countQuery, values);
  const total = countResult.rows[0]?.total ?? 0;

  const dataResult = await db.query(dataQuery, [...values, limit, offset]);

  return {
    rows: dataResult.rows as Order[],
    total,
  };
}

/**
 * Update order status
 */
export async function updateOrderStatusRepo(
  orderId: string,
  status: string,
  updatedBy: string,
  client?: { query: (text: string, params?: any[]) => Promise<any> }
): Promise<void> {
  const executor = client ?? db;

  const query = `
    UPDATE orders
    SET status = $2,
        updated_by = $3,
        updated_at = NOW()
    WHERE id = $1
  `;

  await executor.query(query, [orderId, status, updatedBy]);
}
