import express from 'express';
import { createNotificationController } from '../controllers/notification.controller.js';

export function createNotificationRouter(notificationService) {
  const router = express.Router();
  const controller = createNotificationController(notificationService);

  router.get('/', controller.getAll);
  router.post('/', controller.create);

  return router;
}
