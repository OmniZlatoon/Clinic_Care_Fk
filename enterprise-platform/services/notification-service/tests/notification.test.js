import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createApp } from '../src/app.js';

describe('notification-service unit tests', () => {
  let server;
  let baseUrl;
  const notifications = [];
  const pool = {
    async query(sql, values = []) {
      if (sql.includes('SELECT 1 FROM notification_svc.notifications')) return { rows: [] };
      if (sql.includes('FROM notification_svc.notifications')) {
        return { rows: [...notifications].sort((a, b) => b.createdAt - a.createdAt) };
      }
      if (sql.includes('INSERT INTO notification_svc.notifications')) {
        const [channel, recipientId, message, correlationId] = values;
        const record = {
          id: randomUUID(),
          channel,
          recipientId,
          message,
          correlationId,
          createdAt: new Date(),
        };
        notifications.push(record);
        return { rows: [record] };
      }
      throw new Error('Unexpected database query');
    },
  };

  before(async () => {
    const app = createApp({ pool });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /health and /api-docs.json return OK and OpenAPI spec', async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    assert.deepEqual(await healthRes.json(), { status: 'OK', service: 'notification-service' });

    const specRes = await fetch(`${baseUrl}/api-docs.json`);
    assert.equal(specRes.status, 200);
    const spec = await specRes.json();
    assert.equal(spec.openapi, '3.0.3');
  });

  it('GET /api/v1/notifications lists notifications', async () => {
    const res = await fetch(`${baseUrl}/api/v1/notifications`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(Array.isArray(body.data));
  });

  it('persists a created notification and returns it from a later list request', async () => {
    const created = await fetch(`${baseUrl}/api/v1/notifications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ channel: 'SMS', recipientId: 'patient-001', message: 'Appointment reminder' }),
    });
    assert.equal(created.status, 201);
    const { data: item } = await created.json();
    assert.equal(item.recipientId, 'patient-001');

    const listed = await fetch(`${baseUrl}/api/v1/notifications`);
    const body = await listed.json();
    assert.equal(body.count, 1);
    assert.equal(body.data[0].id, item.id);
  });

  it('checks database readiness and rejects invalid channels', async () => {
    assert.equal((await fetch(`${baseUrl}/health/ready`)).status, 200);
    const res = await fetch(`${baseUrl}/api/v1/notifications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ channel: 'FAX', message: 'Not supported' }),
    });
    assert.equal(res.status, 400);
  });
});
