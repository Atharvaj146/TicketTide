import Anthropic from '@anthropic-ai/sdk';
import { ClaudeSearchInterpreter } from './ai/claudeSearchInterpreter.js';
import { GroqSearchInterpreter, OpenRouterSearchInterpreter } from './ai/chatCompletionsSearchInterpreter.js';
import type { SearchInterpreter } from './ai/searchInterpreter.js';
import { buildServices, createApp } from './app.js';
import { loadConfig } from './config.js';
import { createDatabase } from './db/database.js';
import { seedDemoEvents } from './demoData.js';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: fall back to the defaults in config.ts.
}

const config = loadConfig();
const db = createDatabase(config.databasePath);
const now = () => new Date();

// A search should feel instant: a short timeout, then keyword search takes over.
function createSearchInterpreter(): SearchInterpreter | null {
  if (config.groqApiKey) return new GroqSearchInterpreter(config.groqApiKey, config.aiSearchModel);
  if (config.openRouterApiKey) return new OpenRouterSearchInterpreter(config.openRouterApiKey, config.aiSearchModel);
  if (config.anthropicApiKey) {
    const client = new Anthropic({ apiKey: config.anthropicApiKey, timeout: 15_000, maxRetries: 1 });
    return new ClaudeSearchInterpreter(client, config.aiSearchModel);
  }
  console.warn('No GROQ_API_KEY, OPENROUTER_API_KEY or ANTHROPIC_API_KEY; AI search will fall back to keyword search.');
  return null;
}

const deps = {
  db,
  jwtSecret: config.jwtSecret,
  now,
  corsOrigin: config.corsOrigin,
  searchInterpreter: createSearchInterpreter(),
  staticDir: config.staticDir,
};

// Admins cannot self-register, so the configured admin account is created on startup.
await buildServices(deps).auth.ensureAdmin(config.adminEmail, config.adminPassword);
if (config.seedDemoData) console.log(`Seeded ${seedDemoEvents(db, now())} demo event(s).`);

createApp(deps).listen(config.port, () => {
  console.log(`TicketTide listening on http://localhost:${config.port}`);
});
