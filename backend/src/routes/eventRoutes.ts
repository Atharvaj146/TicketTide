import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth.js';
import type { EventService } from '../services/eventService.js';
import { addSeatsSchema, eventCreateSchema, eventSearchSchema, eventUpdateSchema } from '../validation/eventSchemas.js';
import { validate } from '../validation/validate.js';

export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

/** Event routes. The caller applies `requireAuth`; admin-only routes add `requireAdmin`. */
export function eventRoutes(events: EventService): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  // Registered before "/:id" so "search" is not read as an id.
  router.get('/search', (req, res) => {
    res.json(events.search(validate(eventSearchSchema, req.query)));
  });

  router.get('/:id', (req, res) => {
    res.json(events.getById(validate(idParamSchema, req.params).id));
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(validate(eventCreateSchema, req.body)));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json(events.update(id, validate(eventUpdateSchema, req.body)));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(validate(idParamSchema, req.params).id);
    res.status(204).end();
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const { seats } = validate(addSeatsSchema, req.body);
    res.json(events.addSeats(id, seats));
  });

  return router;
}
