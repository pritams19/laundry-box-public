import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorizeRoles } from "../../middlewares/role.middleware";
import { UserRole } from "../../shared/enums/user-role.enum";
import {
  getDailyOrdersReportController,
  listDailyOrdersReportController,
  getReportsSummaryController,
} from "./reports.controller";

const router = Router();

/**
 * GET /reports/summary
 * Admin-only - Get aggregated reports summary
 */
router.get("/summary", authMiddleware, authorizeRoles(UserRole.ADMIN), getReportsSummaryController);

/**
 * GET /reports/orders/daily?date=YYYY-MM-DD
 * Admin-only
 */
router.get("/orders/daily", authMiddleware, authorizeRoles(UserRole.ADMIN), getDailyOrdersReportController);

/**
 * GET /reports/orders/daily/list?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&page=1&limit=20
 * Admin-only
 */
router.get(
  "/orders/daily/list",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  listDailyOrdersReportController
);

export default router;
