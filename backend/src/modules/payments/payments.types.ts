import { PaymentMode } from '../../shared/enums/payment-mode.enum';
import { PaymentStatus } from '../../shared/enums/payment-status.enum';

/**
 * Core Payment entity
 * Mirrors the payments table structure
 */
export interface Payment {
  id: string;
  orderId: string;
  mode: PaymentMode;
  status: PaymentStatus;
  paidAt?: string | null;
  recordedBy: string;
  createdAt: string;
}

/**
 * Payload to record a new payment
 */
export interface CreatePaymentInput {
  orderId: string;
  mode: PaymentMode;
}

/**
 * Query params for listing payments (order-scoped)
 */
export interface ListPaymentsQuery {
  orderId: string;
}

/**
 * Payments summary statistics
 */
export interface PaymentsSummary {
  stats: {
    totalOrders: number;
    paidOrders: number;
    unpaidOrders: number;
    totalRevenue: number;
    pendingAmount: number;
  };
  recentPayments: Array<{
    id: string;
    orderId: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    totalAmount: number;
    paymentStatus: string;
    paymentMode: string | null;
    paidAt: string | null;
    createdAt: string;
  }>;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
