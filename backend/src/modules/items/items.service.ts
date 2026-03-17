import {
  createItem,
  listItems,
  getItemById,
  updateItem,
  deleteItem,
} from './items.repo';
import { CreateItemInput, UpdateItemInput, Item } from './items.types';
import {
  ItemNotFoundError,
  InvalidItemError,
} from '../../shared/errors/items.errors';
import { recordAuditLog } from '../audit/audit.service';
import { deactivatePricingForItem } from '../pricing/pricing.service';

/**
 * Create a new item
 * ADMIN only (enforced at route level)
 */
export const createItemService = async (
  input: CreateItemInput,
  performedBy: string,
  performedByRole: string
): Promise<Item> => {
  if (!input.name || input.name.trim() === '') {
    throw new InvalidItemError('Item name is required');
  }

  const item = await createItem({
    name: input.name.trim(),
  });

  await recordAuditLog({
    entityType: 'item',
    entityId: item.id,
    action: 'item_created',
    beforeState: null, //we don't have the previous state here but could fetch if needed
    afterState: { ...item },
    performedBy,
    performedByRole,
  });

  return item;
};

/**
 * List all items (active + inactive)
 * Filtering (if needed later) should happen here
 */
export const listItemsService = async (): Promise<Item[]> => {
  return listItems();
};

/**
 * Get item by ID
 */
export const getItemByIdService = async (itemId: string): Promise<Item> => {
  const item = await getItemById(itemId);

  if (!item) {
    throw new ItemNotFoundError();
  }

  return item;
};

/**
 * Update item (name and/or isActive)
 */
export const updateItemService = async (
  itemId: string,
  input: UpdateItemInput,
  performedBy: string,
  performedByRole: string
): Promise<Item> => {
  if (
    input.name !== undefined &&
    input.name.trim() === ''
  ) {
    throw new InvalidItemError('Item name cannot be empty');
  }

  const updatedItem = await updateItem(itemId, {
    name: input.name?.trim(),
    isActive: input.isActive,
  });

  if (!updatedItem) {
    throw new ItemNotFoundError();
  }

  // If item is being deactivated, cascade deactivate pricing
  if (input.isActive === false) {
    await deactivatePricingForItem(itemId, performedBy, performedByRole);
  }

  await recordAuditLog({
    entityType: 'item',
    entityId: updatedItem.id,
    action: 'item_updated',
    beforeState: null, // we don't have the previous state here but could fetch if needed
    afterState: { ...updatedItem },
    performedBy,
    performedByRole,
  });

  return updatedItem;
};

/**
 * Soft delete item (set isActive = false)
 */
export const deleteItemService = async (
  itemId: string,
  performedBy: string,
  performedByRole: string
): Promise<void> => {
  const deleted = await deleteItem(itemId);

  if (!deleted) {
    throw new ItemNotFoundError();
  }

  // Cascade deactivate all pricing for this item
  await deactivatePricingForItem(itemId, performedBy, performedByRole);

  await recordAuditLog({
    entityType: 'item',
    entityId: itemId,
    action: 'item_deleted',
    beforeState: null, // we don't have the previous state here but could fetch if needed
    afterState: { isActive: false },
    performedBy,
    performedByRole,
  });
};
