import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { DatabaseSync } from 'node:sqlite';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';

describe('Visit Flow API & Business Rules', () => {
  let db: DatabaseSync;
  let app: ReturnType<typeof createApp>;
  let authToken: string;

  beforeEach(async () => {
    db = createDatabase(':memory:');
    app = createApp(db);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'andi.sales@visitflow.test',
      password: 'password123',
    });

    expect(loginRes.status).toBe(200);
    authToken = loginRes.body.token;
  });

  afterEach(() => {
    db.close();
  });

  it('rejects unauthenticated requests and ignores URL identity manipulation', async () => {
    const noAuth = await request(app).get('/api/activities');
    expect(noAuth.status).toBe(401);

    const badToken = await request(app)
      .get('/api/entities')
      .set('Authorization', 'Bearer invalid-token');
    expect(badToken.status).toBe(401);

    // URL query parameters must never override authenticated token identity
    const meRes = await request(app)
      .get('/api/auth/me?userId=usr-003&role=COORDINATOR')
      .set('Authorization', `Bearer ${authToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.id).toBe('usr-001');
    expect(meRes.body.user.role).toBe('SALES');
  });

  it('applies combined filters, inclusive date boundaries, and keeps summary consistent', async () => {
    const res = await request(app)
      .get('/api/activities?segment=B2G&status=VISITED&from=2026-03-01&to=2026-03-15&search=melati')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.map((a: { id: string }) => a.id)).toEqual(['act-001', 'act-005']);
    expect(res.body.summary).toEqual({
      total: 2,
      visited: 2,
      notVisited: 0,
    });

    const invalidDateRange = await request(app)
      .get('/api/activities?from=2026-03-31&to=2026-03-01')
      .set('Authorization', `Bearer ${authToken}`);
    expect(invalidDateRange.status).toBe(400);
  });

  it('validates input and creates visit plans with salesName (master & fallback entity)', async () => {
    const invalidRes = await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        entityId: '',
        segment: 'B2G',
        visitDate: 'invalid-date',
      });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error.code).toBe('VALIDATION_ERROR');

    const createMaster = await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        entityId: 'ent-001',
        segment: 'B2G',
        visitDate: '2026-03-18',
        salesName: 'Siti Rahma',
      });

    expect(createMaster.status).toBe(201);
    expect(createMaster.body.data.entityName).toBe('Kantor Layanan Melati');
    expect(createMaster.body.data.status).toBe('NOT_VISITED');
    expect(createMaster.body.data.salesName).toBe('Siti Rahma');

    const createFromHistory = await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        entityId: 'ent-hist-001',
        segment: 'B2G',
        visitDate: '2026-03-29',
      });

    expect(createFromHistory.status).toBe(201);
    expect(createFromHistory.body.data.entityName).toBe('Balai Arsip Nusantara');
    expect(createFromHistory.body.data.salesName).toBe('Andi Pratama');
  });

  it('updates visit status between VISITED and NOT_VISITED with salesName', async () => {
    const visitRes = await request(app)
      .patch('/api/activities/act-002')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        status: 'VISITED',
        salesName: 'Andi Pratama',
      });

    expect(visitRes.status).toBe(200);
    expect(visitRes.body.data.status).toBe('VISITED');
    expect(visitRes.body.data.salesName).toBe('Andi Pratama');
    expect(visitRes.body.data.visitedAt).toBeTruthy();

    const revertRes = await request(app)
      .patch('/api/activities/act-002')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'NOT_VISITED' });

    expect(revertRes.status).toBe(200);
    expect(revertRes.body.data.status).toBe('NOT_VISITED');
    expect(revertRes.body.data.visitedAt).toBeNull();
  });

  it('returns master entities without duplicates, distinguishes similar names by type, and falls back to history', async () => {
    const similarRes = await request(app)
      .get('/api/entities?segment=B2B&search=sinar')
      .set('Authorization', `Bearer ${authToken}`);

    expect(similarRes.status).toBe(200);
    expect(similarRes.body.data).toHaveLength(2);
    expect(
      similarRes.body.data.map((e: { type: string; source: string }) => `${e.type}:${e.source}`),
    ).toEqual(['Koperasi:MASTER', 'Perusahaan:MASTER']);

    db.prepare(
      "INSERT INTO entities (id, name, type, segment, region) VALUES ('ent-dup', 'Toko Sinar Jaya', 'Perusahaan', 'B2B', 'Jakarta')",
    ).run();
    const dedupRes = await request(app)
      .get('/api/entities?segment=B2B&search=sinar')
      .set('Authorization', `Bearer ${authToken}`);
    expect(dedupRes.body.data).toHaveLength(2);

    const fallbackRes = await request(app)
      .get('/api/entities?segment=B2G&search=arsip')
      .set('Authorization', `Bearer ${authToken}`);

    expect(fallbackRes.status).toBe(200);
    expect(fallbackRes.body.data).toHaveLength(1);
    expect(fallbackRes.body.data[0]).toMatchObject({
      id: 'ent-hist-001',
      name: 'Balai Arsip Nusantara',
      type: 'Instansi',
      source: 'HISTORY_FALLBACK',
    });
  });

  it('validates manipulated IDs and handles empty filter results consistently', async () => {
    const badIdRes = await request(app)
      .patch('/api/activities/bad!id$param')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'VISITED' });
    expect(badIdRes.status).toBe(400);

    const notFoundRes = await request(app)
      .patch('/api/activities/act-nonexistent')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'VISITED' });
    expect(notFoundRes.status).toBe(404);

    const emptyFilterRes = await request(app)
      .get('/api/activities?search=tidak-ada-entitas-ini')
      .set('Authorization', `Bearer ${authToken}`);
    expect(emptyFilterRes.status).toBe(200);
    expect(emptyFilterRes.body.data).toEqual([]);
    expect(emptyFilterRes.body.summary).toEqual({
      total: 0,
      visited: 0,
      notVisited: 0,
    });
  });
});
