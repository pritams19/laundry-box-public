import { PoolClient } from 'pg';
import { db } from '../../config/db';
import { Price } from './pricing.types';

/**
 * Fetch active price for a given service + item combination
 * Used internally by Orders module
 */
export async function findActivePrice(
  serviceId: string,
  itemId: string
): Promise<Price | null> {
  const query = `
    SELECT
      id,
      service_id AS "serviceId",
      item_id AS "itemId",
      price,
      is_active AS "isActive",
      created_at AS "createdAt"
    FROM price_list
    WHERE service_id = $1
      AND item_id = $2
      AND is_active = true
    LIMIT 1
  `;

  const { rows } = await db.query(query, [serviceId, itemId]);
  return rows[0] || null;
}

/**
 * Create a new price entry (admin only)
 * Assumes service layer handles validation
 */
export async function createPrice(
  client: PoolClient,
  data: {
    serviceId: string;
    itemId: string;
    price: number;
  }
): Promise<Price> {
  const query = `
    INSERT INTO price_list (
      service_id,
      item_id,
      price,
      is_active
    )
    VALUES ($1, $2, $3, true)
    RETURNING
      id,
      service_id AS "serviceId",
      item_id AS "itemId",
      price,
      is_active AS "isActive",
      created_at AS "createdAt"
  `;

  const { rows } = await client.query(query, [
    data.serviceId,
    data.itemId,
    data.price,
  ]);

  return rows[0];
}

/**
 * Deactivate existing active prices for a service + item combination
 * Used to enforce single active price rule
 */
export async function deactivateExistingPrices(
  client: PoolClient,
  serviceId: string,
  itemId: string
): Promise<void> {
  const query = `
    UPDATE price_list
    SET is_active = false
    WHERE service_id = $1
      AND item_id = $2
      AND is_active = true
  `;

  await client.query(query, [serviceId, itemId]);
}

/**
 * List all prices (admin only)
 */
export async function listPrices(): Promise<Price[]> {
  const query = `
    SELECT
      id,
      service_id AS "serviceId",
      item_id AS "itemId",
      price,
      is_active AS "isActive",
      created_at AS "createdAt"
    FROM price_list
    ORDER BY created_at DESC
  `;

  const { rows } = await db.query(query);
  return rows;
}

/**
 * Deactivate all active pricing for a specific item
 * Used when an item is soft-deleted
 */
export async function deactivatePricingByItemId(
  itemId: string
): Promise<number> {
  const query = `
    UPDATE price_list
    SET is_active = false
    WHERE item_id = $1
      AND is_active = true
  `;

  const result = await db.query(query, [itemId]);
  return result.rowCount || 0;
}

/**
 * Deactivate all active pricing for a specific service
 * Used when a service is soft-deleted
 */
export async function deactivatePricingByServiceId(
  serviceId: string
): Promise<number> {
  const query = `
    UPDATE price_list
    SET is_active = false
    WHERE service_id = $1
      AND is_active = true
  `;

  const result = await db.query(query, [serviceId]);
  return result.rowCount || 0;
}

/**
 * Find a price by ID
 * Used before deletion for audit logging
 */
export async function findPriceById(
  priceId: string
): Promise<Price | null> {
  const query = `
    SELECT
      id,
      service_id AS "serviceId",
      item_id AS "itemId",
      price,
      is_active AS "isActive",
      created_at AS "createdAt"
    FROM price_list
    WHERE id = $1
  `;

  const { rows } = await db.query(query, [priceId]);
  return rows[0] || null;
}

/**
 * Hard delete a price entry by ID
 * Admin only - permanently removes the pricing entry
 */
export async function deletePriceById(
  priceId: string
): Promise<boolean> {
  const query = `
    DELETE FROM price_list
    WHERE id = $1
  `;

  const result = await db.query(query, [priceId]);
  return (result.rowCount || 0) > 0;
}