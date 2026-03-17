import { Request, Response, NextFunction } from 'express';
import { recordPayment, listPaymentsByOrder, getPaymentsSummary } from './payments.service';

/**
 * POST /payments
 * Record a payment for an order
 */
export async function recordPaymentController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = (req as any).user;

    const payment = await recordPayment(
      req.body,
      user.id,
      user.role
    );

    res.status(201).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /payments?orderId=uuid
 * List payments for an order
 */
export async function listPaymentsByOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const payments = await listPaymentsByOrder(
      req.query.orderId as string
    );

    res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /payments/summary
 * Get payments summary with statistics and recent activity
 */
export async function getPaymentsSummaryController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

    const summary = await getPaymentsSummary(page, limit);

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
