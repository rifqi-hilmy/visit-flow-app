import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { requireAuth } from '../middleware/auth.js';
import { listEntities } from '../services/visit.service.js';
import { entitiesQuerySchema } from '../validators/schemas.js';
import { formatZodError } from './validation.js';

export function createEntitiesRouter(db: DatabaseSync): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', (req, res) => {
    const parsed = entitiesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const data = listEntities(db, parsed.data);
    res.json({ data });
  });

  return router;
}
