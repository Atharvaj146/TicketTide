import { buildServices, createApp } from './app.js';
import { loadConfig } from './config.js';
import { createDatabase } from './db/database.js';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: fall back to the defaults in config.ts.
}

const config = loadConfig();
const db = createDatabase(config.databasePath);
const now = () => new Date();
const deps = { db, jwtSecret: config.jwtSecret, now, corsOrigin: config.corsOrigin };

// Admins cannot self-register, so the configured admin account is created on startup.
await buildServices(deps).auth.ensureAdmin(config.adminEmail, config.adminPassword);

createApp(deps).listen(config.port, () => {
  console.log(`Event booking API listening on http://localhost:${config.port}`);
});
