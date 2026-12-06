const RETURNING_COLUMNS = `
  id,
  channel,
  recipient_id AS "recipientId",
  message,
  correlation_id AS "correlationId",
  created_at AS "createdAt"
`;

export class NotificationRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async getAll() {
    const { rows } = await this.pool.query(`
      SELECT ${RETURNING_COLUMNS}
      FROM notification_svc.notifications
      ORDER BY created_at DESC, id DESC
    `);
    return rows;
  }

  async create({ channel, recipientId, message, correlationId }) {
    const { rows } = await this.pool.query(`
      INSERT INTO notification_svc.notifications
        (channel, recipient_id, message, correlation_id)
      VALUES ($1, $2, $3, $4)
      RETURNING ${RETURNING_COLUMNS}
    `, [channel, recipientId, message, correlationId]);
    return rows[0];
  }
}
