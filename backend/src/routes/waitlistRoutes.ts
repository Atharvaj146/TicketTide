import { Router } from 'express';
import { currentUser } from '../middleware/auth.js';
import type { WaitlistService } from '../services/waitlistService.js';
import { validate } from '../validation/validate.js';
import { bookTicketsSchema } from './bookingRoutes.js';
import { idParamSchema } from './eventRoutes.js';

/** POST /api/events/:id/waitlist, mounted under /api/events. */
export function eventWaitlistRoutes(waitlist: WaitlistService): Router {
  const router = Router();
  router.post('/:id/waitlist', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const { tickets } = validate(bookTicketsSchema, req.body);
    res.status(201).json(waitlist.join(currentUser(req).id, id, tickets));
  });
  return router;
}

/** /api/waitlist routes. */
export function waitlistRoutes(waitlist: WaitlistService): Router {
  const router = Router();

  router.get('/me', (req, res) => {
    res.json(waitlist.listForUser(currentUser(req).id));
  });

  router.delete('/:id', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json(waitlist.leave(currentUser(req).id, id));
  });

  return router;
}
