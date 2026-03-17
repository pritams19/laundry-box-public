import { startServer } from './server';

/**
 * Application entry point.
 *
 * Responsibilities:
 * - Start the HTTP server
 * - Handle top-level process errors
 */

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  // eslint-disable-next-line no-console
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the server
startServer();
