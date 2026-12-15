import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { type AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import {
  createActivity,
  listActivities,
  updateActivityStatus,
} from '../services/visit.service.js';
import {
  activitiesQuerySchema,
  activityIdParamSchema,
  createActivitySchema,
  updateActivitySchema,
} from '../validators/schemas.js';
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

  router.patch('/:id', (req, res) => {
    const paramResult = activityIdParamSchema.safeParse(req.params);
    if (!paramResult.success) {
      res.status(400).json(formatZodError(paramResult.error));
      return;
    }

    const bodyResult = updateActivitySchema.safeParse(req.body);
    if (!bodyResult.success) {
      res.status(400).json(formatZodError(bodyResult.error));
      return;
    }

    const updated = updateActivityStatus(db, paramResult.data.id, bodyResult.data);
    res.json({ data: updated });
  });

  return router;
}
