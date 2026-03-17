/**
 * Thrown when a service is not found
 */
export class ServiceNotFoundError extends Error {
  public readonly statusCode = 404;

  constructor(message = 'Service not found') {
    super(message);
    this.name = 'ServiceNotFoundError';
  }
}

/**
 * Thrown when service input is invalid
 */
export class InvalidServiceError extends Error {
  public readonly statusCode = 400;

  constructor(message = 'Invalid service data') {
    super(message);
    this.name = 'InvalidServiceError';
  }
}
