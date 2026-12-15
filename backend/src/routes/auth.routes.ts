import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import {
  type AuthenticatedRequest,
  requireAuth,
  signAuthToken,
} from '../middleware/auth.js';
import type { PublicUser } from '../types.js';
import { verifyPassword } from '../utils/password.js';
import { loginSchema } from '../validators/schemas.js';
import { formatZodError } from './validation.js';

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: PublicUser['role'];
}

export function createAuthRouter(db: DatabaseSync): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const row = db
      .prepare('SELECT id, email, password_hash, name, role FROM users WHERE LOWER(email) = LOWER(?)')
      .get(parsed.data.email) as UserRow | undefined;

    if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
      res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email atau kata sandi tidak sesuai',
        },
      });
      return;
    }

    const user: PublicUser = {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
    };

    const token = signAuthToken(user);
    res.json({ token, user });
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  return router;
}
