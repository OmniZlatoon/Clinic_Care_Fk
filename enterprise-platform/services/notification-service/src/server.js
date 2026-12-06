import 'dotenv/config';
import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { createPool } from './config/pool.js';
import { migrate } from './db/migrate.js';

const config = loadConfig();
const pool = createPool(config.databaseUrl);
try {
  await migrate(pool, {
    log: (message) => console.log(JSON.stringify({ level: 'info', service: 'notification-service', message })),
  });
} catch (error) {
  await pool.end();
  throw error;
}
const app = createApp({ pool });
const server = app.listen(config.port, () => {
  console.log(JSON.stringify({
    level: 'info',
    service: 'notification-service',
    message: 'Notification Service listening.',
    port: config.port,
  }));
});

let closing = false;
async function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(JSON.stringify({ level: 'info', service: 'notification-service', message: 'Shutting down', signal }));
  server.close(async (error) => {
    try {
      await pool.end();
      if (error) process.exitCode = 1;
    } catch (closeError) {
      console.error(JSON.stringify({
        level: 'error',
        service: 'notification-service',
        message: 'Database pool shutdown failed',
        code: closeError.code,
      }));
      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
