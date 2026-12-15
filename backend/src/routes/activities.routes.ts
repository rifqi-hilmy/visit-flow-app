import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { type AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { createActivity, listActivities } from '../services/visit.service.js';
import { activitiesQuerySchema, createActivitySchema } from '../validators/schemas.js';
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

  router.post('/', (req: AuthenticatedRequest, res) => {
    const parsed = createActivitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const created = createActivity(db, parsed.data, req.user!);
    res.status(201).json({ data: created });
  });

  return router;
}
