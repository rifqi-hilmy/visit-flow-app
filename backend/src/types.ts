export type Segment = 'B2G' | 'B2B';
export type VisitStatus = 'NOT_VISITED' | 'VISITED';
export type UserRole = 'SALES' | 'COORDINATOR';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash' | 'createdAt'>;

export interface Entity {
  id: string;
  name: string;
  type: string;
  segment: Segment;
  region: string;
}

export interface EntityOption extends Entity {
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
