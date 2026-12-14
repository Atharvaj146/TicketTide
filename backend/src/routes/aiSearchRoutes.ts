import { Router } from 'express';
import { z } from 'zod';
import { currentUser } from '../middleware/auth.js';
import type { AiSearchService } from '../services/aiSearchService.js';
import { validate } from '../validation/validate.js';

const aiSearchQuerySchema = z.object({
  q: z.string('Type what you are looking for').trim().min(1, 'Type what you are looking for').max(200, 'Keep it under 200 characters'),
});

/** GET /api/events/ai-search?q=..., mounted under /api/events before "/:id". */
export function aiSearchRoutes(aiSearch: AiSearchService): Router {
  const router = Router();
  router.get('/ai-search', async (req, res) => {
    const { q } = validate(aiSearchQuerySchema, req.query);
    res.json(await aiSearch.search(currentUser(req).id, q));
  });
  return router;
}
