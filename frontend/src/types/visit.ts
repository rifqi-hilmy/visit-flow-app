export type Segment = 'B2G' | 'B2B';
export type VisitStatus = 'NOT_VISITED' | 'VISITED';
export type UserRole = 'SALES' | 'COORDINATOR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}
