import { asyncHandler } from '../utils/async-handler.js';

export function createNotificationController(notificationService) {
  return {
    getAll: asyncHandler(async (_req, res) => {
      const items = await notificationService.getAll();
      res.status(200).json({ count: items.length, data: items });
    }),

    create: asyncHandler(async (req, res) => {
      const correlationId = req.correlationId || req.headers['x-correlation-id'];
      const created = await notificationService.create(req.body, correlationId);
      res.status(201).json({ data: created });
    }),
  };
}
