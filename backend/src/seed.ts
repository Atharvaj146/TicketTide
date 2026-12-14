import { loadConfig } from './config.js';
import { createDatabase } from './db/database.js';
import { seedDemoEvents } from './demoData.js';

/** Loads a handful of demo events (dated relative to today) into the database. */
try {
  process.loadEnvFile('.env');
} catch {
  // defaults
}

const added = seedDemoEvents(createDatabase(loadConfig().databasePath), new Date());
console.log(`Seeded ${added} demo event(s).`);
