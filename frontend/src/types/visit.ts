export type Segment = 'B2G' | 'B2B';
export type VisitStatus = 'NOT_VISITED' | 'VISITED';
export type UserRole = 'SALES' | 'COORDINATOR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface EntityOption {
  id: string;
  name: string;
  type: string;
  segment: Segment;
  region: string;
  source: 'MASTER' | 'HISTORY_FALLBACK';
  displayLabel: string;
}

export interface VisitActivity {
  id: string;
  entityId: string;
  entityName: string;
  entityType: string;
  segment: Segment;
  region: string;
  visitDate: string;
  status: VisitStatus;
  salesName: string;
  createdByUserId: string;
  visitedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivitySummary {
  total: number;
  visited: number;
  notVisited: number;
}

export interface ActivityFilters {
  segment: '' | Segment;
  status: '' | VisitStatus;
  from: string;
  to: string;
  search: string;
}
