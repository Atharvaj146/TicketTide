import { Router, type RequestHandler } from 'express';
import { currentUser } from '../middleware/auth.js';
import type { HoldService } from '../services/holdService.js';
import { validate } from '../validation/validate.js';
import { bookTicketsSchema } from './bookingRoutes.js';
import { idParamSchema } from './eventRoutes.js';

/** POST /api/events/:id/holds, mounted under /api/events. */
export function eventHoldRoutes(holds: HoldService): Router {
  const router = Router();
  router.post('/:id/holds', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const { tickets } = validate(bookTicketsSchema, req.body);
    res.status(201).json(holds.create(currentUser(req).id, id, tickets));
  });
  return router;
}

/** /api/holds routes. */
export function holdRoutes(holds: HoldService): Router {
  const router = Router();

  router.get('/:id', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json(holds.get(currentUser(req).id, id));
  });

  router.post('/:id/confirm', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.status(201).json(holds.confirm(currentUser(req).id, id));
  });

  router.delete('/:id', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json(holds.release(currentUser(req).id, id));
  });

  return router;
}

/** Returns timed-out holds' seats before a request reads or changes seat counts. */
export function releaseExpiredHolds(holds: HoldService): RequestHandler {
  return (_req, _res, next) => {
    holds.releaseExpired();
    next();
  };
}
