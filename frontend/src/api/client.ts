import type { User } from '../types/visit';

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
