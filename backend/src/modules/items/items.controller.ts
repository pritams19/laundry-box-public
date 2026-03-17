import { Request, Response, NextFunction } from 'express';
import {
  createItemService,
  listItemsService,
  getItemByIdService,
  updateItemService,
  deleteItemService,
} from './items.service';

/**
 * Create item
 * ADMIN only (enforced at route level)
 */
export const createItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user;

    const item = await createItemService(
      req.body,
      user.id,
      user.role
    );

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all items
 */
export const listItems = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const items = await listItemsService();

    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get item by ID
 */
export const getItemById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { itemId } = req.params;

    const item = await getItemByIdService(itemId);

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update item
 */
export const updateItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { itemId } = req.params;
    const user = (req as any).user;

    const updatedItem = await updateItemService(
      itemId,
      req.body,
      user.id,
      user.role
    );

    res.status(200).json({
      success: true,
      data: updatedItem,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete item (soft delete)
 */
export const deleteItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { itemId } = req.params;
    const user = (req as any).user;

    await deleteItemService(
      itemId,
      user.id,
      user.role
    );

    res.status(200).json({
      success: true,
      message: 'Item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
