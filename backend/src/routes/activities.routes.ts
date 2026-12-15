import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { requireAuth } from '../middleware/auth.js';
import { listActivities } from '../services/visit.service.js';
import { activitiesQuerySchema } from '../validators/schemas.js';
import { formatZodError } from './validation.js';

export function createActivitiesRouter(db: DatabaseSync): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', (req, res) => {
    const parsed = activitiesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const result = listActivities(db, parsed.data);
    res.json(result);
  });

  return router;
}
