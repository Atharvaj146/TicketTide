import express from 'express';
import cors from 'cors';
import { resolve } from 'node:path';
import type { SearchInterpreter } from './ai/searchInterpreter.js';
import type { Database } from './db/database.js';
import { requireAuth } from './middleware/auth.js';
import { housekeeping } from './middleware/housekeeping.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { BookingRepository } from './repositories/bookingRepository.js';
import { EventRepository } from './repositories/eventRepository.js';
import { HoldRepository } from './repositories/holdRepository.js';
import { WaitlistRepository } from './repositories/waitlistRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { aiSearchRoutes } from './routes/aiSearchRoutes.js';
import { authRoutes } from './routes/authRoutes.js';
import { bookingRoutes, eventBookingRoutes } from './routes/bookingRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { eventHoldRoutes, holdRoutes } from './routes/holdRoutes.js';
import { bookingTicketRoutes, checkInRoutes } from './routes/ticketRoutes.js';
import { eventWaitlistRoutes, waitlistRoutes } from './routes/waitlistRoutes.js';
import { AiSearchService } from './services/aiSearchService.js';
import { AuthService } from './services/authService.js';
import { BookingService } from './services/bookingService.js';
import { EventService } from './services/eventService.js';
import { HoldService } from './services/holdService.js';
import { TicketService } from './services/ticketService.js';
import { WaitlistService } from './services/waitlistService.js';
import { createTicketSigner } from './tickets/ticketCode.js';

export interface AppDependencies {
  db: Database;
  jwtSecret: string;
  /** Injected clock so time-based business rules can be tested deterministically. */
  now: () => Date;
  corsOrigin?: string;
  /** Turns plain-language searches into filters. Without one, AI search falls back to keyword search. */
  searchInterpreter?: SearchInterpreter | null;
  /** Folder of the built frontend. When set, this server also hosts the website (production). */
  staticDir?: string;
}

/** Composition root: wires repositories -> services -> routes. */
export function buildServices({ db, jwtSecret, now, searchInterpreter = null }: AppDependencies) {
  const users = new UserRepository(db);
  const eventRepository = new EventRepository(db);
  const auth = new AuthService(users, jwtSecret, now);
  const events = new EventService(eventRepository, now);
  const bookingRepository = new BookingRepository(db);
  const bookings = new BookingService(db, eventRepository, bookingRepository, now);
  const holds = new HoldService(db, eventRepository, new HoldRepository(db), bookingRepository, now);
  const waitlist = new WaitlistService(db, eventRepository, new WaitlistRepository(db), holds, now);
  const tickets = new TicketService(bookingRepository, createTicketSigner(jwtSecret), now);
  const aiSearch = new AiSearchService(events, searchInterpreter, now);
  return { auth, events, bookings, holds, waitlist, tickets, aiSearch };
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
  // Expire timed-out holds and offer free seats to waitlists before seats are read or changed.
  const tidy = housekeeping(services.holds, services.waitlist);
  app.use(
    '/api/events',
    authenticated,
    tidy,
    aiSearchRoutes(services.aiSearch), // before eventRoutes, so "ai-search" is not read as an event id
    eventRoutes(services.events),
    eventBookingRoutes(services.bookings),
    eventHoldRoutes(services.holds),
    eventWaitlistRoutes(services.waitlist),
  );
  app.use('/api/bookings', authenticated, tidy, bookingRoutes(services.bookings), bookingTicketRoutes(services.tickets));
  app.use('/api/check-in', authenticated, checkInRoutes(services.tickets));
  app.use('/api/holds', authenticated, tidy, holdRoutes(services.holds));
  app.use('/api/waitlist', authenticated, tidy, waitlistRoutes(services.waitlist));

  if (deps.staticDir) {
    const indexHtml = resolve(deps.staticDir, 'index.html');
    app.use(express.static(deps.staticDir));
    // Page links such as /events/3 belong to the React router: answer them with the app.
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
      res.sendFile(indexHtml);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
