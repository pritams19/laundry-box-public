/****
 * Item entity
 * Represents a physical item that can be processed (e.g. Shirt, Saree)
 */
export interface Item {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Input payload for creating a new item
 */
export interface CreateItemInput {
  name: string;
}

/**
 * Input payload for updating an existing item
 */
export interface UpdateItemInput {
  name?: string;
  isActive?: boolean;
}
