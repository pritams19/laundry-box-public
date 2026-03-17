/**
 * Thrown when a user is not found
 */
export class UserNotFoundError extends Error {
    public readonly statusCode = 404;
  
    constructor(message = 'User not found') {
      super(message);
      this.name = 'UserNotFoundError';
    }
}

/**
 * Thrown when attempting to create a user with an existing username
 */
export class UserAlreadyExistsError extends Error {
    public readonly statusCode = 409;
  
    constructor(message = 'User already exists') {
      super(message);
      this.name = 'UserAlreadyExistsError';
    }
}
