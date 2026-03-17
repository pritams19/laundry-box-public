import { db } from '../../config/db';
import { Item, CreateItemInput, UpdateItemInput } from './items.types';

/**
 * Insert a new item
 */
export const createItem = async (
  input: CreateItemInput
): Promise<Item> => {
  const result = await db.query(
    `
    INSERT INTO item_catalog (id, name, is_active, created_at)
    VALUES (gen_random_uuid(), $1, true, NOW())
    RETURNING id, name, is_active, created_at
    `,
    [input.name]
  );

  const row = result.rows[0];

  return {
    id: row.id,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
};

/**
 * Fetch all items
 */
export const listItems = async (): Promise<Item[]> => {
  const result = await db.query(
    `
    SELECT id, name, is_active, created_at
    FROM item_catalog
    ORDER BY name ASC
    `
  );

  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  }));
};

/**
 * Fetch item by ID
 */
export const getItemById = async (itemId: string): Promise<Item | null> => {
  const result = await db.query(
    `
    SELECT id, name, is_active, created_at
    FROM item_catalog
    WHERE id = $1
    `,
    [itemId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
};

/**
 * Update item name
 */
export const updateItem = async (
  itemId: string,
  input: UpdateItemInput
): Promise<Item | null> => {
  const fields: string[] = [];
  const values: any[] = [];
  let index = 1;

  if (input.name !== undefined) {
    fields.push(`name = $${index++}`);
    values.push(input.name);
  }

  if (input.isActive !== undefined) {
    fields.push(`is_active = $${index++}`);
    values.push(input.isActive);
  }

  if (fields.length === 0) {
    return null;
  }

  values.push(itemId);

  const result = await db.query(
    `
    UPDATE item_catalog
    SET ${fields.join(', ')}
    WHERE id = $${index}
    RETURNING id, name, is_active, created_at
    `,
    values
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
};

/**
 * Delete item
 */
export const deleteItem = async (itemId: string): Promise<boolean> => {
  const result = await db.query(
    `
    UPDATE item_catalog
    SET is_active = false
    WHERE id = $1
    `,
    [itemId]
  );

  return result.rowCount === 1;
};
