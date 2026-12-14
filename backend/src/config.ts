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
    /** AI search is on only when a key is set (used in this order: Groq, OpenRouter, Anthropic); otherwise searches fall back to keywords. */
    groqApiKey: env.GROQ_API_KEY || undefined,
    openRouterApiKey: env.OPENROUTER_API_KEY || undefined,
    anthropicApiKey: env.ANTHROPIC_API_KEY || undefined,
    /** Model for AI search; each provider has its own default and naming. */
    aiSearchModel: env.AI_SEARCH_MODEL || undefined,
    /** Built frontend to host from this server (production), e.g. ../frontend/dist. */
    staticDir: env.STATIC_DIR || undefined,
    /** Load the demo events on start (for a hosted demo whose database starts empty). */
    seedDemoData: env.SEED_DEMO_DATA === 'true',
  };
}
