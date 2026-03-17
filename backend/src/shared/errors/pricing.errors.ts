

/**
 * Thrown when no active price exists for a given service + item combination
 */
export class PriceNotFoundError extends Error {
  public readonly statusCode = 422;

  constructor(message = 'No active price configured for the selected service and item') {
    super(message);
    this.name = 'PriceNotFoundError';
  }
}

/**
 * Thrown when provided price input is invalid
 */
export class InvalidPriceError extends Error {
  public readonly statusCode = 422;

  constructor(message = 'Configured price is invalid') {
    super(message);
    this.name = 'InvalidPriceError';
  }
}
