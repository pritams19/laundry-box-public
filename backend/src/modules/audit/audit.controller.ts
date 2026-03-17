import { Request, Response, NextFunction } from 'express';
import { listAuditLogsService } from './audit.service';

/**
 * GET /audit-logs
 * Admin-only audit log listing with pagination & filters
 */
export const listAuditLogsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      page,
      limit,
      entityType,
      entityId,
      action,
      performedBy,
      fromDate,
      toDate,
    } = req.query;

    const result = await listAuditLogsService({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      entityType: entityType as string | undefined,
      entityId: entityId as string | undefined,
      action: action as string | undefined,
      performedBy: performedBy as string | undefined,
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
};
