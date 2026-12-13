import express from 'express';
import cors from 'cors';
import type { Database } from './db/database.js';

export interface AppDependencies {
  db: Database;
  jwtSecret: string;
  /** Injected clock so time-based business rules can be tested deterministically. */
  now: () => Date;
  corsOrigin?: string;
}

export function createApp(_deps: AppDependencies) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  return app;
}
