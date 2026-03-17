import { Router } from "express";
import { createPriceController, listPricesController, deletePriceController } from "./pricing.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorizeRoles } from "../../middlewares/role.middleware";
import { UserRole } from "../../shared/enums/user-role.enum";
import { validate } from "../../middlewares/validate.middleware";
import { upsertPricingSchema } from "./pricing.schema";

const router = Router();

/**
 * Admin: create a new price
 */
router.post(
  "/",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validate(upsertPricingSchema),
  createPriceController
);

/**
 * Admin and Staff: list all prices
 */
router.get("/", authMiddleware, authorizeRoles(UserRole.ADMIN, UserRole.STAFF), listPricesController);

/**
 * Admin: delete a price (hard delete)
 */
router.delete(
  "/:priceId",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  deletePriceController
);

export default router;
