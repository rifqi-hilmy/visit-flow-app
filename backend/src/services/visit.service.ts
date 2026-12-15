import type {
  ActivitySummary,
  Entity,
  EntityOption,
  PublicUser,
  Segment,
  VisitActivity,
  VisitStatus,
} from "../types.js";
import type { DatabaseSync, SQLInputValue } from "node:sqlite";

import { randomUUID } from "node:crypto";

interface EntityRow {
  id: string;
  name: string;
  type: string;
  segment: Segment;
  region: string;
}

interface ActivityRow {
  id: string;
  entity_id: string;
  entity_name: string;
  entity_type: string;
  segment: Segment;
  region: string;
  visit_date: string;
  status: VisitStatus;
  sales_name: string;
  created_by_user_id: string;
  visited_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityFilters {
  segment?: Segment;
  status?: VisitStatus;
  from?: string;
  to?: string;
  search?: string;
}

export interface EntityFilters {
  segment?: Segment;
  search?: string;
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, string[]>,
  ) {
    super(message);
  }
}

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function mapActivityRow(row: ActivityRow): VisitActivity {
  return {
    id: row.id,
    entityId: row.entity_id,
    entityName: row.entity_name,
    entityType: row.entity_type,
    segment: row.segment,
    region: row.region,
    visitDate: row.visit_date,
    status: row.status,
    salesName: row.sales_name,
    createdByUserId: row.created_by_user_id,
    visitedAt: row.visited_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listActivities(
  db: DatabaseSync,
  filters: ActivityFilters,
): { data: VisitActivity[]; summary: ActivitySummary } {
  const conditions: string[] = [];
  const params: SQLInputValue[] = [];

  if (filters.segment) {
    conditions.push("segment = ?");
    params.push(filters.segment);
  }
  if (filters.status) {
    conditions.push("status = ?");
    params.push(filters.status);
  }
  if (filters.from) {
    conditions.push("visit_date >= ?");
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push("visit_date <= ?");
    params.push(filters.to);
  }
  if (filters.search) {
    conditions.push("LOWER(entity_name) LIKE LOWER(?) ESCAPE '\\'");
    params.push(`%${escapeLike(filters.search)}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT id, entity_id, entity_name, entity_type, segment, region,
              visit_date, status, sales_name, created_by_user_id, visited_at, created_at, updated_at
       FROM visit_activities
       ${whereClause}
       ORDER BY visit_date ASC, created_at DESC`,
    )
    .all(...params) as unknown as ActivityRow[];

  const data = rows.map(mapActivityRow);
  const visited = data.filter((item) => item.status === "VISITED").length;

  return {
    data,
    summary: {
      total: data.length,
      visited,
      notVisited: data.length - visited,
    },
  };
}

function buildEntityWhere(
  filters: EntityFilters,
  nameColumn: string,
): {
  whereClause: string;
  params: SQLInputValue[];
} {
  const conditions: string[] = [];
  const params: SQLInputValue[] = [];

  if (filters.segment) {
    conditions.push("segment = ?");
    params.push(filters.segment);
  }
  if (filters.search) {
    conditions.push(`LOWER(${nameColumn}) LIKE LOWER(?) ESCAPE '\\'`);
    params.push(`%${escapeLike(filters.search)}%`);
  }

  return {
    whereClause:
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

function deduplicateEntities(
  rows: Array<Entity & { source: "MASTER" | "HISTORY_FALLBACK" }>,
): EntityOption[] {
  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();
  const unique: Array<Entity & { source: "MASTER" | "HISTORY_FALLBACK" }> = [];

  for (const row of rows) {
    const signature = `${row.name.trim().toLowerCase()}|${row.type.trim().toLowerCase()}|${row.segment}`;
    if (seenIds.has(row.id) || seenSignatures.has(signature)) {
      continue;
    }
    seenIds.add(row.id);
    seenSignatures.add(signature);
    unique.push(row);
  }

  const nameCounts = new Map<string, number>();
  for (const item of unique) {
    const normalized = item.name.trim().toLowerCase();
    nameCounts.set(normalized, (nameCounts.get(normalized) ?? 0) + 1);
  }

  return unique.map((item) => {
    const hasSimilarName =
      (nameCounts.get(item.name.trim().toLowerCase()) ?? 0) > 1;
    return {
      ...item,
      displayLabel: hasSimilarName
        ? `${item.name} (${item.type})`
        : `${item.name} — ${item.type}`,
    };
  });
}

export function listEntities(
  db: DatabaseSync,
  filters: EntityFilters,
): EntityOption[] {
  const masterFilter = buildEntityWhere(filters, "name");
  const masterRows = db
    .prepare(
      `SELECT id, name, type, segment, region
       FROM entities
       ${masterFilter.whereClause}
       ORDER BY name ASC, type ASC`,
    )
    .all(...masterFilter.params) as unknown as EntityRow[];

  if (masterRows.length > 0) {
    return deduplicateEntities(
      masterRows.map((row) => ({ ...row, source: "MASTER" as const })),
    );
  }

  const historyFilter = buildEntityWhere(filters, "entity_name");
  const historyRows = db
    .prepare(
      `SELECT DISTINCT entity_id AS id, entity_name AS name, entity_type AS type, segment, region
       FROM visit_activities
       ${historyFilter.whereClause}
       ORDER BY entity_name ASC, entity_type ASC`,
    )
    .all(...historyFilter.params) as unknown as EntityRow[];

  return deduplicateEntities(
    historyRows.map((row) => ({ ...row, source: "HISTORY_FALLBACK" as const })),
  );
}

function resolveEntityById(db: DatabaseSync, entityId: string): Entity | null {
  const master = db
    .prepare(
      "SELECT id, name, type, segment, region FROM entities WHERE id = ?",
    )
    .get(entityId) as EntityRow | undefined;
  if (master) return master;

  const fromHistory = db
    .prepare(
      `SELECT entity_id AS id, entity_name AS name, entity_type AS type, segment, region
       FROM visit_activities
       WHERE entity_id = ?
       LIMIT 1`,
    )
    .get(entityId) as EntityRow | undefined;
  return fromHistory ?? null;
}

export function createActivity(
  db: DatabaseSync,
  input: {
    entityId: string;
    segment: Segment;
    visitDate: string;
    salesName?: string;
  },
  user: PublicUser,
): VisitActivity {
  const entity = resolveEntityById(db, input.entityId);
  if (!entity) {
    throw new AppError(
      404,
      "ENTITY_NOT_FOUND",
      "Entitas yang dipilih tidak ditemukan",
    );
  }

  const now = new Date().toISOString();
  const id = `act-${randomUUID().slice(0, 8)}`;
  const salesName = input.salesName?.trim() || user.name;

  db.prepare(
    `INSERT INTO visit_activities (
      id, entity_id, entity_name, entity_type, segment, region,
      visit_date, status, sales_name, created_by_user_id, visited_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    entity.id,
    entity.name,
    entity.type,
    input.segment,
    entity.region,
    input.visitDate,
    "NOT_VISITED",
    salesName,
    user.id,
    null,
    now,
    now,
  );

  const created = db
    .prepare(
      `SELECT id, entity_id, entity_name, entity_type, segment, region,
              visit_date, status, sales_name, created_by_user_id, visited_at, created_at, updated_at
       FROM visit_activities WHERE id = ?`,
    )
    .get(id) as unknown as ActivityRow;

  return mapActivityRow(created);
}

export function updateActivityStatus(
  db: DatabaseSync,
  id: string,
  input: { status: VisitStatus; salesName?: string },
): VisitActivity {
  const existing = db
    .prepare("SELECT id, sales_name FROM visit_activities WHERE id = ?")
    .get(id) as { id: string; sales_name: string } | undefined;

  if (!existing) {
    throw new AppError(
      404,
      "ACTIVITY_NOT_FOUND",
      "Rencana kunjungan tidak ditemukan",
    );
  }

  const now = new Date().toISOString();
  const visitedAt = input.status === "VISITED" ? now : null;
  const salesName = input.salesName?.trim() || existing.sales_name;

  db.prepare(
    `UPDATE visit_activities
     SET status = ?, sales_name = ?, visited_at = ?, updated_at = ?
     WHERE id = ?`,
  ).run(input.status, salesName, visitedAt, now, id);

  const updated = db
    .prepare(
      `SELECT id, entity_id, entity_name, entity_type, segment, region,
              visit_date, status, sales_name, created_by_user_id, visited_at, created_at, updated_at
       FROM visit_activities WHERE id = ?`,
    )
    .get(id) as unknown as ActivityRow;

  return mapActivityRow(updated);
}
