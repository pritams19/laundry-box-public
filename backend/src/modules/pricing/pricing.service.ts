import { db } from '../../config/db';
import {
  CreatePriceInput,
  Price,
} from './pricing.types';
import {
  createPrice,
  deactivateExistingPrices,
  findActivePrice,
  listPrices,
  deactivatePricingByItemId,
  deactivatePricingByServiceId,
  findPriceById,
  deletePriceById,
} from './pricing.repo';
import {
  PriceNotFoundError,
  InvalidPriceError,
} from '../../shared/errors/pricing.errors';
import { recordAuditLog } from '../audit/audit.service';

/**
 * Fetch active price for Orders module
 */
export async function getActivePrice(
  serviceId: string,
  itemId: string
): Promise<Price> {
  const price = await findActivePrice(serviceId, itemId);

  if (!price) {
    throw new PriceNotFoundError(
      `No active price found for service ${serviceId} and item ${itemId}`
    );
  }

  return price;
}

/**
 * Admin: create a new price
 * Ensures only one active price exists per service + item
 */
export async function createNewPrice(
  input: CreatePriceInput,
  performedBy: string,
  performedByRole: string
): Promise<Price> {
  if (input.price < 0) {
    throw new InvalidPriceError('Price must be zero or greater');
  }

  const existingPrice = await findActivePrice(
    input.serviceId,
    input.itemId
  );

  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // deactivate old active prices
    await deactivateExistingPrices(
      client,
      input.serviceId,
      input.itemId
    );

    // create new price
    const price = await createPrice(client, input);

    await recordAuditLog(
      {
        entityType: 'price',
        entityId: price.id,
        action: 'price_created',
        beforeState: existingPrice
          ? {
              price: existingPrice.price,
              isActive: existingPrice.isActive,
            }
          : null,
        afterState: {
          price: price.price,
          isActive: price.isActive,
        },
        performedBy,
        performedByRole,
      },
      client
    );

    await client.query('COMMIT');
    return price;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Admin: list all prices
 */
export async function listAllPrices(): Promise<Price[]> {
  return listPrices();
}

/**
 * Deactivate all active pricing for a specific item
 * Used when an item is soft-deleted
 */
export async function deactivatePricingForItem(
  itemId: string,
  performedBy: string,
  performedByRole: string
): Promise<void> {
  const affectedCount = await deactivatePricingByItemId(itemId);
  
  if (affectedCount > 0) {
    await recordAuditLog({
      entityType: 'price',
      entityId: itemId,
      action: 'pricing_deactivated_by_item',
      beforeState: null,
      afterState: { affectedCount, reason: 'item_deleted' },
      performedBy,
      performedByRole,
    });
  }
}

/**
 * Deactivate all active pricing for a specific service
 * Used when a service is soft-deleted
 */
export async function deactivatePricingForService(
  serviceId: string,
  performedBy: string,
  performedByRole: string
): Promise<void> {
  const affectedCount = await deactivatePricingByServiceId(serviceId);
  
  if (affectedCount > 0) {
    await recordAuditLog({
      entityType: 'price',
      entityId: serviceId,
      action: 'pricing_deactivated_by_service',
      beforeState: null,
      afterState: { affectedCount, reason: 'service_deleted' },
      performedBy,
      performedByRole,
    });
  }
}

/**
 * Admin: hard delete a price entry
 * Permanently removes the pricing entry from the database
 */
export async function deletePrice(
  priceId: string,
  performedBy: string,
  performedByRole: string
): Promise<void> {
  // Fetch price before deletion for audit logging
  const priceToDelete = await findPriceById(priceId);
  
  if (!priceToDelete) {
    throw new PriceNotFoundError(`Price with ID ${priceId} not found`);
  }

  // Delete the price
  const deleted = await deletePriceById(priceId);

  if (!deleted) {
    throw new PriceNotFoundError(`Failed to delete price with ID ${priceId}`);
  }

  // Record audit log
  await recordAuditLog({
    entityType: 'price',
    entityId: priceId,
    action: 'price_deleted',
    beforeState: {
      itemId: priceToDelete.itemId,
      serviceId: priceToDelete.serviceId,
      price: priceToDelete.price,
      isActive: priceToDelete.isActive,
    },
    afterState: {},
    performedBy,
    performedByRole,
  });
}
