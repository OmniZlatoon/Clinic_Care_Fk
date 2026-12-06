import express from 'express';
import swaggerSpec from '../config/swagger.js';
import { createNotificationRouter } from './notification.routes.js';

export function createRoutes({ notificationService, pool }) {
  const router = express.Router();

  router.get('/api-docs.json', (_req, res) => {
    res.json(swaggerSpec);
  });

  router.get('/docs/openapi.json', (_req, res) => {
    res.json(swaggerSpec);
  });

  router.get('/health', (_req, res) => {
    res.json({ status: 'OK', service: 'notification-service' });
  });

  router.get('/health/ready', async (_req, res, next) => {
    try {
      await pool.query('SELECT 1 FROM notification_svc.notifications LIMIT 0');
      return res.json({
        status: 'READY',
        service: 'notification-service',
        database: 'connected',
      });
    } catch (error) {
      return next(error);
    }
  });

  router.use('/api/v1/notifications', createNotificationRouter(notificationService));

  return router;
}
