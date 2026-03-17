/**
 * Thrown when attempting to pay an already fully paid order
 */
export class OrderAlreadyPaidError extends Error {
  public readonly statusCode = 400;

  constructor(message = 'Order is already paid') {
    super(message);
    this.name = 'OrderAlreadyPaidError';
  }
}

/**
 * Thrown when an order does not exist while recording payment
 */
export class OrderNotFoundForPaymentError extends Error {
  public readonly statusCode = 404;

  constructor(message = 'Order not found for payment') {
    super(message);
    this.name = 'OrderNotFoundForPaymentError';
  }
}
