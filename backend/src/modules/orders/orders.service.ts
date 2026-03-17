import {
  OrderNotFoundError,
  InvalidOrderStateError,
  OrderValidationError,
} from "../../shared/errors/orders.errors";
import { v4 as uuidv4 } from "uuid";
import {
  CreateOrderRequest,
  Order,
  OrderItem,
  OrderWithItems,
} from "./orders.types";
import { OrderStatus } from "../../shared/enums/order-status.enum";
import { PaymentStatus } from "../../shared/enums/payment-status.enum";
import {
  createOrderRepo,
  findOrderByIdRepo,
  updateOrderStatusRepo,
  findOrderByOrderNumberRepo,
} from "./orders.repo";
import { AuthenticatedUser } from "../auth/auth.types";
import { getActivePrice } from "../pricing/pricing.service";
import { db } from "../../config/db";
import { recordAuditLog } from "../audit/audit.service";
import { listOrdersRepo } from "./orders.repo";
import { parsePagination, buildPaginationMeta } from "../../utils/pagination";
import { PaginationQuery } from "../../shared/types/pagination.types";

/**
 * Orders Service
 *
 * Responsibilities:
 * - Enforce order business rules
 * - Generate order numbers (date-based)
 * - Initialize order lifecycle & payment state
 * - Prepare order aggregate for persistence
 *
 * Does NOT:
 * - Contain SQL
 * - Handle HTTP concerns
 */

/**
 * Generate date-based order number: ORD-YYYYMMDD-XXXX
 * Sequence resets every day.
 */
async function generateOrderNumber(): Promise<string> {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");

  const datePart = `${yyyy}${mm}${dd}`;

  // NOTE: For now we rely on DB uniqueness + transaction safety
  // Sequence generation will be refined if concurrency increases
  const randomSuffix = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");

  return `ORD-${datePart}-${randomSuffix}`;
}

/**
 * Create a new order
 */
export async function createOrder(
  payload: CreateOrderRequest,
  user: AuthenticatedUser
): Promise<{ order: Order; items: OrderItem[] }> {
  if (!payload.items || payload.items.length === 0) {
    throw new OrderValidationError("Order must contain at least one item");
  }

  const client = await db.getClient();

  try {
    await client.query("BEGIN");

    const orderId = uuidv4();
    const orderNumber = await generateOrderNumber();

    let totalAmount = 0;
    const items: OrderItem[] = [];

    for (const item of payload.items) {
      const price = await getActivePrice(item.serviceId, item.itemId);

      const unitPrice = price.price;
      const lineTotal = unitPrice * item.quantity;

      totalAmount += lineTotal;

      items.push({
        id: uuidv4(),
        serviceId: item.serviceId,
        itemId: item.itemId,
        quantity: item.quantity,
        unitPrice,
        lineTotal,
      });
    }

    if (totalAmount <= 0) {
      throw new OrderValidationError("Total amount must be greater than zero");
    }

    const order: Order = {
      id: orderId,
      orderNumber,
      customerId: payload.customerId,
      status: OrderStatus.RECEIVED,
      paymentStatus: PaymentStatus.UNPAID,
      deliveryDate: payload.deliveryDate,
      createdBy: user.id,
      totalAmount,
      createdAt: new Date().toISOString(),
    };

    await createOrderRepo({ order, items }, client);

    await recordAuditLog(
      {
        entityType: "order",
        entityId: order.id,
        action: "create",
        beforeState: null,
        afterState: {
          ...order,
          items,
        },
        performedBy: user.id,
        performedByRole: user.role,
      },
      client
    );

    await client.query("COMMIT");

    return { order, items };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Fetch order by ID
 */
export async function getOrderById(orderId: string): Promise<OrderWithItems> {
  const result = await findOrderByIdRepo(orderId);

  if (!result || !result.order) {
    throw new OrderNotFoundError();
  }

  return {
    order: result.order,
    items: result.items,
  };
}

/**
 * Fetch order by order number (for public invoice access)
 */
export async function getOrderByOrderNumber(orderNumber: string): Promise<OrderWithItems> {
  const result = await findOrderByOrderNumberRepo(orderNumber);

  if (!result || !result.order) {
    throw new OrderNotFoundError();
  }

  return {
    order: result.order,
    items: result.items,
  };
}

/**
 * List orders with pagination and optional filters
 */
export async function listOrders(
  query: PaginationQuery & {
    status?: OrderStatus;
    paymentStatus?: PaymentStatus;
    customerId?: string;
    fromDate?: string;
    toDate?: string;
  }
) {
  const pagination = parsePagination(query.page, query.limit);

  const { rows, total } = await listOrdersRepo({
    pagination,
    filters: {
      status: query.status,
      paymentStatus: query.paymentStatus,
      customerId: query.customerId,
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
}

/**
 * Validate allowed order status transitions
 */
function validateOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus
) {
  const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.RECEIVED]: [OrderStatus.PROCESSING],
    [OrderStatus.PROCESSING]: [OrderStatus.READY],
    [OrderStatus.READY]: [OrderStatus.DELIVERED],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELLED]: [],
  };

  const allowedNext = allowedTransitions[currentStatus] || [];

  if (!allowedNext.includes(nextStatus)) {
    throw new InvalidOrderStateError(
      `Cannot change order status from ${currentStatus} to ${nextStatus}`
    );
  }
}

/**
 * Update order status
 */
export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  user: AuthenticatedUser
) {
  const { order, items } = await findOrderByIdRepo(orderId);

  if (!order) {
    throw new OrderNotFoundError();
  }

  validateOrderStatusTransition(order.status, nextStatus);

  await updateOrderStatusRepo(order.id, nextStatus, user.id);

  await recordAuditLog({
    entityType: "order",
    entityId: order.id,
    action: "status_update",
    beforeState: {
      status: order.status,
    },
    afterState: {
      ...order,
      status: nextStatus,
    },
    performedBy: user.id,
    performedByRole: user.role,
  });

  return {
    ...order,
    status: nextStatus,
    items,
  };
}
