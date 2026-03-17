export class AuthError extends Error {
    public readonly statusCode = 401;
  
    constructor(message = 'Authentication failed') {
      super(message);
      this.name = 'AuthError';
    }
}
