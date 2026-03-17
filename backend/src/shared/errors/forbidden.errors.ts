/**
 * ForbiddenError
 * Thrown when an authenticated user does not have permission
 * to perform a specific action.
 */
export class ForbiddenError extends Error {
    public readonly statusCode = 403;
  
    constructor(message = "You do not have permission to perform this action") {
      super(message);
      this.name = "ForbiddenError";
    }
}
