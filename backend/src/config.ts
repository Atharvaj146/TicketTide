import { DEFAULT_AI_SEARCH_MODEL } from './ai/claudeSearchInterpreter.js';
import { randomBytes } from 'node:crypto';

/** Reads runtime configuration from the environment, with safe local-development defaults. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const jwtSecret = env.JWT_SECRET ?? randomBytes(32).toString('hex');
  if (!env.JWT_SECRET) {
    console.warn('JWT_SECRET is not set; using a random secret (tokens will not survive a restart).');
  }
  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? './data/events.db',
    jwtSecret,
    adminEmail: env.ADMIN_EMAIL ?? 'admin@example.com',
    adminPassword: env.ADMIN_PASSWORD ?? 'Admin@12345',
    corsOrigin: env.CORS_ORIGIN ?? 'http://localhost:5173',
    /** AI search is on only when a key is set; otherwise searches fall back to keywords. */
    anthropicApiKey: env.ANTHROPIC_API_KEY || undefined,
    aiSearchModel: env.AI_SEARCH_MODEL || DEFAULT_AI_SEARCH_MODEL,
  };
}
