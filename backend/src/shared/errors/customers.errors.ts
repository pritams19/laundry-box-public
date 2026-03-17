export class CustomerAlreadyExistsError extends Error {
  public readonly statusCode = 400;

  constructor(message = "Customer with this phone already exists") {
    super(message);
    this.name = "CustomerAlreadyExistsError";
  }
}

export class CustomerNotFoundError extends Error {
  public readonly statusCode = 404;

  constructor(message = "Customer not found") {
    super(message);
    this.name = "CustomerNotFoundError";
  }
}

export class InvalidCustomerInputError extends Error {
  public readonly statusCode = 400;

  constructor(message = "Name and phone are required") {
    super(message);
    this.name = "InvalidCustomerInputError";
  }
}
