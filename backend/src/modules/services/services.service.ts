import {
  createService,
  listServices,
  getServiceById,
  updateService,
  deleteService,
} from './services.repo';
import {
  CreateServiceInput,
  UpdateServiceInput,
  Service,
} from './services.types';
import {
  ServiceNotFoundError,
  InvalidServiceError,
} from '../../shared/errors/services.errors';
import { recordAuditLog } from '../audit/audit.service';
import { deactivatePricingForService } from '../pricing/pricing.service';

/**
 * Create a new service
 * ADMIN only (enforced at route level)
 */
export const createServiceService = async (
  input: CreateServiceInput,
  performedBy: string,
  performedByRole: string
): Promise<Service> => {
  if (!input.code || input.code.trim() === '') {
    throw new InvalidServiceError('Service code is required');
  }

  if (!input.name || input.name.trim() === '') {
    throw new InvalidServiceError('Service name is required');
  }

  const service = await createService({
    code: input.code.trim(),
    name: input.name.trim(),
  });

  await recordAuditLog({
    entityType: 'service',
    entityId: service.id,
    action: 'service_created',
    beforeState: null, //we don't have the previous state here but could fetch if needed
    afterState: { ...service },
    performedBy,
    performedByRole,
  });

  return service;
};

/**
 * List all services (active + inactive)
 */
export const listServicesService = async (): Promise<Service[]> => {
  return listServices();
};

/**
 * Get service by ID
 */
export const getServiceByIdService = async (
  serviceId: string
): Promise<Service> => {
  const service = await getServiceById(serviceId);

  if (!service) {
    throw new ServiceNotFoundError();
  }

  return service;
};

/**
 * Update service (partial update)
 */
export const updateServiceService = async (
  serviceId: string,
  input: UpdateServiceInput,
  performedBy: string,
  performedByRole: string
): Promise<Service> => {
  if (
    input.code !== undefined &&
    input.code.trim() === ''
  ) {
    throw new InvalidServiceError('Service code cannot be empty');
  }

  if (
    input.name !== undefined &&
    input.name.trim() === ''
  ) {
    throw new InvalidServiceError('Service name cannot be empty');
  }

  const updatedService = await updateService(serviceId, {
    code: input.code?.trim(),
    name: input.name?.trim(),
    isActive: input.isActive,
  });

  if (!updatedService) {
    throw new ServiceNotFoundError();
  }

  // If service is being deactivated, cascade deactivate pricing
  if (input.isActive === false) {
    await deactivatePricingForService(serviceId, performedBy, performedByRole);
  }

  await recordAuditLog({
    entityType: 'service',
    entityId: updatedService.id,
    action: 'service_updated',
    beforeState: null, // we don't have the previous state here but could fetch if needed
    afterState: { ...updatedService },
    performedBy,
    performedByRole,
  });

  return updatedService;
};

/**
 * Soft delete service (set is_active = false)
 */
export const deleteServiceService = async (
  serviceId: string,
  performedBy: string,
  performedByRole: string
): Promise<void> => {
  const deleted = await deleteService(serviceId);

  if (!deleted) {
    throw new ServiceNotFoundError();
  }

  // Cascade deactivate all pricing for this service
  await deactivatePricingForService(serviceId, performedBy, performedByRole);

  await recordAuditLog({
    entityType: 'service',
    entityId: serviceId,
    action: 'service_deleted',
    beforeState: null, // we don't have the previous state here but could fetch if needed
    afterState: { isActive: false },
    performedBy,
    performedByRole,
  });
};
