import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildHashedSeedUsers, SEED_ACTIVITIES, SEED_ENTITIES } from '../data/seed.js';

export function createDatabase(dbPath: string): DatabaseSync {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');

  initSchema(db);
  seedIfEmpty(db);

  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('SALES', 'COORDINATOR')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS entities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      segment TEXT NOT NULL CHECK (segment IN ('B2G', 'B2B')),
      region TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS visit_activities (
      id TEXT PRIMARY KEY,
      entity_id TEXT NOT NULL,
      entity_name TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      segment TEXT NOT NULL CHECK (segment IN ('B2G', 'B2B')),
      region TEXT NOT NULL,
      visit_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('NOT_VISITED', 'VISITED')),
      sales_name TEXT NOT NULL,
      created_by_user_id TEXT NOT NULL,
      visited_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_activities_filters
      ON visit_activities (segment, status, visit_date);
    CREATE INDEX IF NOT EXISTS idx_entities_segment_name
      ON entities (segment, name);
  `);
}

function seedIfEmpty(db: DatabaseSync): void {
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE;');
  try {
    const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
    if (userCount.count === 0) {
      const insertUser = db.prepare(`
        INSERT INTO users (id, email, password_hash, name, role, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const user of buildHashedSeedUsers()) {
        insertUser.run(user.id, user.email, user.passwordHash, user.name, user.role, now);
      }
    }

    const entityCount = db
      .prepare('SELECT COUNT(*) AS count FROM entities')
      .get() as { count: number };
    if (entityCount.count === 0) {
      const insertEntity = db.prepare(`
        INSERT INTO entities (id, name, type, segment, region)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (const entity of SEED_ENTITIES) {
        insertEntity.run(entity.id, entity.name, entity.type, entity.segment, entity.region);
      }
    }

    const activityCount = db
      .prepare('SELECT COUNT(*) AS count FROM visit_activities')
      .get() as { count: number };
    if (activityCount.count === 0) {
      const insertActivity = db.prepare(`
        INSERT INTO visit_activities (
          id, entity_id, entity_name, entity_type, segment, region,
          visit_date, status, sales_name, created_by_user_id, visited_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const act of SEED_ACTIVITIES) {
        insertActivity.run(
          act.id,
          act.entityId,
          act.entityName,
          act.entityType,
          act.segment,
          act.region,
          act.visitDate,
          act.status,
          act.salesName,
          act.createdByUserId,
          act.visitedAt,
          now,
          now,
        );
      }
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}
