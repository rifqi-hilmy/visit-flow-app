import type {
  ActivityFilters,
  ActivitySummary,
  EntityOption,
  Segment,
  User,
  VisitActivity,
  VisitStatus,
} from '../types/visit';

const TOKEN_STORAGE_KEY = 'visit_flow_token';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, string[]>,
  ) {
    super(message);
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function storeToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (authenticated) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && authenticated && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const errBody = payload?.error;
    throw new ApiError(
      response.status,
      errBody?.code ?? 'REQUEST_FAILED',
      errBody?.message ?? 'Gagal memproses permintaan ke server',
      errBody?.details,
    );
  }

  return payload as T;
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<{ token: string; user: User }> {
  return requestJson(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    false,
  );
}

export async function fetchMe(): Promise<{ user: User }> {
  return requestJson('/api/auth/me');
}

export async function fetchActivities(
  filters: ActivityFilters,
): Promise<{ data: VisitActivity[]; summary: ActivitySummary }> {
  const params = new URLSearchParams();
  if (filters.segment) params.set('segment', filters.segment);
  if (filters.status) params.set('status', filters.status);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.search.trim()) params.set('search', filters.search.trim());

  const qs = params.toString();
  return requestJson(`/api/activities${qs ? `?${qs}` : ''}`);
}

export async function createActivity(input: {
  entityId: string;
  segment: Segment;
  visitDate: string;
  salesName: string;
}): Promise<{ data: VisitActivity }> {
  return requestJson('/api/activities', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateActivityStatus(
  id: string,
  input: { status: VisitStatus; salesName?: string },
): Promise<{ data: VisitActivity }> {
  return requestJson(`/api/activities/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function fetchEntities(params: {
  segment?: '' | Segment;
  search?: string;
}): Promise<{ data: EntityOption[] }> {
  const qs = new URLSearchParams();
  if (params.segment) qs.set('segment', params.segment);
  if (params.search?.trim()) qs.set('search', params.search.trim());
  const query = qs.toString();
  return requestJson(`/api/entities${query ? `?${query}` : ''}`);
}
