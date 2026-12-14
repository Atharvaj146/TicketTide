import Anthropic from '@anthropic-ai/sdk';
import { ClaudeSearchInterpreter } from './ai/claudeSearchInterpreter.js';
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
// A search should feel instant: a short timeout and one retry, then keyword search takes over.
const searchInterpreter = config.anthropicApiKey
  ? new ClaudeSearchInterpreter(new Anthropic({ apiKey: config.anthropicApiKey, timeout: 15_000, maxRetries: 1 }), config.aiSearchModel)
  : null;
if (!searchInterpreter) console.warn('ANTHROPIC_API_KEY is not set; AI search will fall back to keyword search.');
const deps = { db, jwtSecret: config.jwtSecret, now, corsOrigin: config.corsOrigin, searchInterpreter };

// Admins cannot self-register, so the configured admin account is created on startup.
await buildServices(deps).auth.ensureAdmin(config.adminEmail, config.adminPassword);

createApp(deps).listen(config.port, () => {
  console.log(`Event booking API listening on http://localhost:${config.port}`);
});
