import { Request, Response, NextFunction } from 'express';
import {
  createNewPrice,
  listAllPrices,
  deletePrice,
} from './pricing.service';

/**
 * Admin: create a new price entry
 */
export async function createPriceController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { serviceId, itemId, price } = req.body;

    const user = (req as any).user;

    const result = await createNewPrice(
      {
        serviceId,
        itemId,
        price,
      },
      user.id,
      user.role
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: list all prices
 */
export async function listPricesController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const prices = await listAllPrices();

    res.status(200).json({
      success: true,
      data: prices,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: delete a price entry (hard delete)
 */
export async function deletePriceController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { priceId } = req.params;
    const user = (req as any).user;

    await deletePrice(priceId, user.id, user.role);

    res.status(200).json({
      success: true,
      message: 'Price deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
