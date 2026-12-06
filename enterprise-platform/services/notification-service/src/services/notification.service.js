import { validationError } from '../utils/errors.js';

const CHANNELS = new Set(['SMS', 'EMAIL', 'PUSH', 'IN_APP']);

export class NotificationService {
  constructor(repository) {
    this.repository = repository;
  }

  getAll() {
    return this.repository.getAll();
  }

  create(payload, correlationId) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw validationError('Notification body must be an object');
    }

    const channel = payload.channel ?? 'SMS';
    const recipientId = payload.recipientId ?? null;
    const message = payload.message ?? '';
    if (typeof channel !== 'string' || !CHANNELS.has(channel)) {
      throw validationError('Notification channel is unsupported');
    }
    if (recipientId !== null && (typeof recipientId !== 'string' || recipientId.length > 200)) {
      throw validationError('Notification recipientId is invalid');
    }
    if (typeof message !== 'string' || message.length > 16000) {
      throw validationError('Notification message is invalid');
    }

    return this.repository.create({
      channel,
      recipientId,
      message,
      correlationId: correlationId || null,
    });
  }
}
