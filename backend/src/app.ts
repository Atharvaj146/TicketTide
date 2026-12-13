import express from 'express';
import cors from 'cors';
import type { Database } from './db/database.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { BookingRepository } from './repositories/bookingRepository.js';
import { EventRepository } from './repositories/eventRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { authRoutes } from './routes/authRoutes.js';
import { bookingRoutes, eventBookingRoutes } from './routes/bookingRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { AuthService } from './services/authService.js';
import { BookingService } from './services/bookingService.js';
import { EventService } from './services/eventService.js';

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
  const eventRepository = new EventRepository(db);
  const auth = new AuthService(users, jwtSecret, now);
  const events = new EventService(eventRepository, now);
  const bookings = new BookingService(db, eventRepository, new BookingRepository(db), now);
  return { auth, events, bookings };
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

  const authenticated = requireAuth(services.auth);
  app.use('/api/events', authenticated, eventRoutes(services.events), eventBookingRoutes(services.bookings));
  app.use('/api/bookings', authenticated, bookingRoutes(services.bookings));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
