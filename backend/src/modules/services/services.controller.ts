import { Request, Response, NextFunction } from 'express';
import {
  createServiceService,
  listServicesService,
  getServiceByIdService,
  updateServiceService,
  deleteServiceService,
} from './services.service';

/**
 * Create service
 * ADMIN only (enforced at route level)
 */
export const createService = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user;

    const service = await createServiceService(
      req.body,
      user.id,
      user.role
    );

    res.status(201).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all services
 */
export const listServices = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const services = await listServicesService();

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get service by ID
 */
export const getServiceById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { serviceId } = req.params;

    const service = await getServiceByIdService(serviceId);

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update service
 */
export const updateService = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { serviceId } = req.params;

    const user = (req as any).user;

    const updatedService = await updateServiceService(
      serviceId,
      req.body,
      user.id,
      user.role
    );

    res.status(200).json({
      success: true,
      data: updatedService,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete service (soft delete)
 */
export const deleteService = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { serviceId } = req.params;

    const user = (req as any).user;

    await deleteServiceService(
      serviceId,
      user.id,
      user.role
    );

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
