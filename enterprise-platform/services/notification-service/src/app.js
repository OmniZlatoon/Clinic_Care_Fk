import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createRoutes } from './routes/index.js';
import { correlationMiddleware } from './middleware/correlation.js';
import { notFoundHandler, errorHandler } from './middleware/error-handler.js';
import { docsRoutes } from './http/docs.js';
import { NotificationRepository } from './repositories/notification.repository.js';
import { NotificationService } from './services/notification.service.js';

export function createApp({ pool }) {
  if (!pool) throw new Error('Notification service requires a PostgreSQL pool');
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(correlationMiddleware);
  app.use(express.json({ limit: '64kb' }));

  if (process.env.API_DOCS_ENABLED === 'true') {
    docsRoutes(app);
  }

  const notificationService = new NotificationService(new NotificationRepository(pool));
  app.use('/', createRoutes({ notificationService, pool }));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
