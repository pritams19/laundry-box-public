/**
 * Orders Domain Errors
 *
 * These errors represent business-rule violations in the Orders domain.
 * They are NOT technical errors and should be thrown from services.
 */

/**
 * Thrown when an order is not found
 */
export class OrderNotFoundError extends Error {
  public readonly statusCode = 404;

  constructor(message = 'Order not found') {
    super(message);
    this.name = 'OrderNotFoundError';
  }
}

/**
 * Thrown when an order state transition is invalid
 */
export class InvalidOrderStateError extends Error {
  public readonly statusCode = 409;

  constructor(message = 'Invalid order state transition') {
    super(message);
    this.name = 'InvalidOrderStateError';
  }
}

/**
 * Thrown when order input is invalid
 */
export class OrderValidationError extends Error {
  public readonly statusCode = 400;

  constructor(message = 'Invalid order data') {
    super(message);
    this.name = 'OrderValidationError';
  }
}
