import { Request, Response, NextFunction } from 'express';
import { getDashboardStats } from './dashboard.service';

/**
 * Dashboard Controller
 *
 * Responsibilities:
 * - Handle HTTP requests for dashboard data
 * - Return formatted responses
 */

/**
 * GET /dashboard/stats
 * Get aggregated dashboard statistics
 */
export async function getDashboardStatsController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const stats = await getDashboardStats();

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}
