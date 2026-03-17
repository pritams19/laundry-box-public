import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { env } from './config/env';
import { errorMiddleware } from './middlewares/error.middleware';
import { requestLogger } from './middlewares/request-logger.middleware';
import authRoutes from './modules/auth/auth.routes';
import customersRoutes from './modules/customers/customers.routes';
import itemsRoutes from './modules/items/items.routes';
import ordersRoutes from './modules/orders/orders.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import pricingRoutes from './modules/pricing/pricing.routes';
import reportsRoutes from './modules/reports/reports.routes';
import servicesRoutes from './modules/services/services.routes';
import auditRoutes from './modules/audit/audit.routes';
import usersRoutes from './modules/users/users.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';

/**
 * Creates and configures the Express application.
 *
 * Responsibilities:
 * - Register global middlewares
 * - Register base routes
 * - Register error handler (last)
 *
 * Does NOT:
 * - Start the server
 * - Contain business logic
 */
export function createApp(): Application {
  const app = express();

  // Security headers
  app.use(helmet());

  // Enable CORS with environment-specific origins
  app.use(
    cors({
      origin: env.cors.allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Rate limiting - prevent brute force attacks
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // Limit each IP to 500 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  // Response compression
  app.use(compression());

  // Parse JSON request bodies with size limit
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging middleware
  app.use(requestLogger);

  // Health check endpoint
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  // Auth routes
  app.use('/auth', authRoutes);

  // Dashboard routes
  app.use('/dashboard', dashboardRoutes);

  // Orders routes
  app.use('/orders', ordersRoutes);

  // Pricing routes
  app.use('/pricing', pricingRoutes);

  // Items routes
  app.use('/items', itemsRoutes);

  // Services routes
  app.use('/services', servicesRoutes);

  // Customers routes
  app.use('/customers', customersRoutes);

  // Users routes (admin-managed)
  app.use('/users', usersRoutes);

  // Payments routes
  app.use('/payments', paymentsRoutes);

  // Reports routes
  app.use('/reports', reportsRoutes);

  // Audit routes (admin-only)
  app.use('/audit-logs', auditRoutes);

  // Error handling middleware (must be last)
  app.use(errorMiddleware);

  return app;
}
