/**
 * Orders Module – Type Definitions
 *
 * This file defines the core domain contracts for Orders.
 * No business logic, no database access, no Express types.
 */

import { OrderStatus } from '../../shared/enums/order-status.enum';
import { PaymentStatus } from '../../shared/enums/payment-status.enum';
import { PaymentMode } from '../../shared/enums/payment-mode.enum';

// ---- Request DTOs ----

/**
 * Order item input while creating an order
 */
export interface CreateOrderItemInput {
  serviceId: string;
  itemId: string;
  quantity: number;
}

/**
 * Create order request payload
 */
export interface CreateOrderRequest {
  customerId: string;
  items: CreateOrderItemInput[];
  deliveryDate?: string; // ISO date string
}

// ---- Core Domain Types ----

/**
 * Order item stored in the system
 */
export interface OrderItem {
  id: string;
  serviceId: string;
  itemId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/**
 * Order aggregate
 */
export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMode?: PaymentMode;
  deliveryDate?: string;
  totalAmount: number;
  createdBy: string; // user id (admin/staff)
  createdAt: string;
  // Optional fields populated by JOINs in repository queries
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
}

/**
 * Full order response with items
 */
export interface OrderResponse {
  order: Order;
  items: OrderItem[];
}

/**
 * Order aggregate used internally by services
 * (Order + its items)
 */
export interface OrderWithItems {
  order: Order;
  items: OrderItem[];
}

// ---- Update DTOs ----

/**
 * Update order status request
 */
export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

/**
 * Record payment request
 */
export interface RecordPaymentRequest {
  paymentMode: PaymentMode;
}
