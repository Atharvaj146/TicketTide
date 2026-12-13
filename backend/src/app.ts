import express from 'express';
import cors from 'cors';
import type { Database } from './db/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { UserRepository } from './repositories/userRepository.js';
import { authRoutes } from './routes/authRoutes.js';
import { AuthService } from './services/authService.js';

export interface AppDependencies {
  db: Database;
  jwtSecret: string;
  /** Injected clock so time-based business rules can be tested deterministically. */
  now: () => Date;
  corsOrigin?: string;
}

/** Composition root: wires repositories -> services -> routes. */
export function buildServices({ db, jwtSecret, now }: AppDependencies) {
  const users = new UserRepository(db);
  const auth = new AuthService(users, jwtSecret, now);
  return { auth };
}

export function createApp(deps: AppDependencies) {
  const services = buildServices(deps);
  const app = express();

  app.use(cors({ origin: deps.corsOrigin ?? '*' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', authRoutes(services.auth));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
