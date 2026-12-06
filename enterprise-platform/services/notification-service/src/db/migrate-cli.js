import { loadConfig } from '../config/env.js';
import { createPool } from '../config/pool.js';
import { migrate } from './migrate.js';

const config = loadConfig();
const pool = createPool(config.databaseUrl);

try {
  const ran = await migrate(pool, { log: console.log });
  console.log(ran.length ? `${ran.length} migration(s) applied` : 'database is up to date');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
