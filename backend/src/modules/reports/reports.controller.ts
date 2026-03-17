import { Request, Response, NextFunction } from 'express';
import {
  getDailyOrdersReport,
  getDailyOrdersReportList,
  getReportsSummary,
} from './reports.service';

/**
 * GET /reports/orders/daily?date=YYYY-MM-DD
 */
export const getDailyOrdersReportController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { date } = req.query;

    if (!date || typeof date !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'date query parameter is required in YYYY-MM-DD format',
      });
    }

    const report = await getDailyOrdersReport(date);

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /reports/orders/daily/list?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&page=1&limit=20
 */
export const listDailyOrdersReportController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { fromDate, toDate, page, limit } = req.query;

    const result = await getDailyOrdersReportList(
      {
        fromDate: typeof fromDate === 'string' ? fromDate : undefined,
        toDate: typeof toDate === 'string' ? toDate : undefined,
      },
      {
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      }
    );

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /reports/summary
 * Get aggregated reports summary statistics
 */
export const getReportsSummaryController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const summary = await getReportsSummary();

    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};
