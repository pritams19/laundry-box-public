import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { checkDbConnection, dbPool } from './config/db';

/**
 * Starts the HTTP server and performs startup checks.
 *
 * Responsibilities:
 * - Verify database connectivity
 * - Start HTTP server
 * - Handle startup errors
 * - Implement graceful shutdown
 */
export async function startServer(): Promise<void> {
  try {
    // Verify database connection before starting server
    await checkDbConnection();

    const app = createApp();
    const server = http.createServer(app);

    server.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`LaundryBox backend running on port ${env.port}`);
      // eslint-disable-next-line no-console
      console.log(`Environment: ${env.nodeEnv}`);
    });

    // Graceful shutdown handler
    const shutdown = async (signal: string) => {
      // eslint-disable-next-line no-console
      console.log(`\n${signal} received. Starting graceful shutdown...`);

      // Stop accepting new connections
      server.close(async (err) => {
        if (err) {
          // eslint-disable-next-line no-console
          console.error('Error during server shutdown:', err);
          process.exit(1);
        }

        // eslint-disable-next-line no-console
        console.log('HTTP server closed');

        try {
          // Close database connections
          await dbPool.end();
          // eslint-disable-next-line no-console
          console.log('Database connections closed');
          
          // eslint-disable-next-line no-console
          console.log('Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('Error closing database connections:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        // eslint-disable-next-line no-console
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    // Listen for termination signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}