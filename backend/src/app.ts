import cors from 'cors';
import express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { env } from './config/env.js';

export function createApp(_db?: DatabaseSync) {
  const app = express();
  app.disable('x-powered-by');

  app.use(
    cors({
      origin: env.corsOrigin,
      methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint tidak ditemukan',
      },
    });
  });

  return app;
}
