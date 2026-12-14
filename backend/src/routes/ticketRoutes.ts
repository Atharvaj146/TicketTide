import { Router } from 'express';
import { z } from 'zod';
import { currentUser, requireAdmin } from '../middleware/auth.js';
import type { TicketService } from '../services/ticketService.js';
import { validate } from '../validation/validate.js';
import { idParamSchema } from './eventRoutes.js';

const checkInSchema = z.object({
  code: z.string('A ticket code is required').trim().min(1, 'A ticket code is required').max(100),
});

/** GET /api/bookings/:id/ticket, mounted under /api/bookings. */
export function bookingTicketRoutes(tickets: TicketService): Router {
  const router = Router();
  router.get('/:id/ticket', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json(tickets.issue(currentUser(req).id, id));
  });
  return router;
}

/** POST /api/check-in: door staff scan a ticket. Admins only. */
export function checkInRoutes(tickets: TicketService): Router {
  const router = Router();
  router.post('/', requireAdmin, (req, res) => {
    const { code } = validate(checkInSchema, req.body);
    res.json(tickets.checkIn(code));
  });
  return router;
}
