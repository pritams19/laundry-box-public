/**
 * Thrown when an item is not found
 */
export class ItemNotFoundError extends Error {
    public readonly statusCode = 404;
  
    constructor(message = 'Item not found') {
      super(message);
      this.name = 'ItemNotFoundError';
    }
}

/**
 * Thrown when item input is invalid
 */
export class InvalidItemError extends Error {
    public readonly statusCode = 400;
  
    constructor(message = 'Invalid item data') {
      super(message);
      this.name = 'InvalidItemError';
    }
}
