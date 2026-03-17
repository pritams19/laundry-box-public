import { Request, Response, NextFunction } from 'express';
import {
  createOrder,
  getOrderById,
  updateOrderStatus,
  listOrders,
  getOrderByOrderNumber,
} from './orders.service';
import { OrderStatus } from '../../shared/enums/order-status.enum';

/**
 * Orders Controller
 *
 * Responsibilities:
 * - Validate HTTP input
 * - Call Orders service
 * - Return HTTP responses
 *
 * Does NOT:
 * - Contain business logic
 * - Handle persistence
 */

export async function createOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await createOrder(req.body, req.user);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getOrderByIdController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { orderId } = req.params;
    const result = await getOrderById(orderId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function listOrdersController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const {
      page,
      limit,
      status,
      paymentStatus,
      customerId,
      fromDate,
      toDate,
    } = req.query;

    const result = await listOrders({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status: status as OrderStatus | undefined,
      paymentStatus: paymentStatus as any,
      customerId: customerId as string | undefined,
      fromDate: fromDate as string | undefined,
      toDate: toDate as string | undefined,
    });

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatusController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { orderId } = req.params;
    const { status } = req.body as { status: OrderStatus };

    const result = await updateOrderStatus(orderId, status, req.user);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

/**
 * Public endpoint: Get order by order number (for invoice sharing)
 * No authentication required
 */
export async function getOrderByOrderNumberController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { orderNumber } = req.params;
    const result = await getOrderByOrderNumber(orderNumber);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
