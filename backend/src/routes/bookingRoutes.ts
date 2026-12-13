import { Router } from 'express';
import { z } from 'zod';
import { currentUser } from '../middleware/auth.js';
import type { BookingService } from '../services/bookingService.js';
import { validate } from '../validation/validate.js';
import { idParamSchema } from './eventRoutes.js';

export const bookTicketsSchema = z.object({
  tickets: z
    .number('Tickets must be a number')
    .int('Tickets must be a whole number')
    .min(1, 'You must book at least 1 ticket'),
});

/** POST /api/events/:id/book — mounted under /api/events. */
export function eventBookingRoutes(bookings: BookingService): Router {
  const router = Router();
  router.post('/:id/book', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const { tickets } = validate(bookTicketsSchema, req.body);
    res.status(201).json(bookings.book(currentUser(req).id, id, tickets));
  });
  return router;
}

/** /api/bookings routes. */
export function bookingRoutes(bookings: BookingService): Router {
  const router = Router();

  router.get('/me', (req, res) => {
    res.json(bookings.listForUser(currentUser(req).id));
  });

  router.post('/:id/cancel', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json(bookings.cancel(currentUser(req).id, id));
  });

  return router;
}
