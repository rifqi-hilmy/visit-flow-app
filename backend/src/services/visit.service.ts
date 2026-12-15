import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import type {
  ActivitySummary,
  Segment,
  VisitActivity,
  VisitStatus,
} from '../types.js';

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
    conditions.push('segment = ?');
    params.push(filters.segment);
  }
  if (filters.status) {
    conditions.push('status = ?');
    params.push(filters.status);
  }
  if (filters.from) {
    conditions.push('visit_date >= ?');
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push('visit_date <= ?');
    params.push(filters.to);
  }
  if (filters.search) {
    conditions.push("LOWER(entity_name) LIKE LOWER(?) ESCAPE '\\'");
    params.push(`%${escapeLike(filters.search)}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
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
  const visited = data.filter((item) => item.status === 'VISITED').length;

  return {
    data,
    summary: {
      total: data.length,
      visited,
      notVisited: data.length - visited,
    },
  };
}
