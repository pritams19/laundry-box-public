import { Request, Response, NextFunction } from 'express';
import {
  createCustomer,
  getCustomerById,
  listCustomers,
  updateCustomer,
} from './customers.service';

/**
 * Create a new customer
 */
export async function createCustomerController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, phone, address } = req.body;

    const user = (req as any).user;

    const customer = await createCustomer(
      { name, phone, address },
      user.id,
      user.role
    );

    res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get customer by ID
 */
export async function getCustomerByIdController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { customerId } = req.params;

    const customer = await getCustomerById(customerId);

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * List customers
 */
export async function listCustomersController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { page, limit } = req.query;

    const result = await listCustomers({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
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

/**
 * Update customer by ID
 */
export async function updateCustomerController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { customerId } = req.params;
    const { name, phone, address } = req.body;

    const user = (req as any).user;

    const customer = await updateCustomer(
      customerId,
      { name, phone, address },
      user.id,
      user.role
    );

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}
