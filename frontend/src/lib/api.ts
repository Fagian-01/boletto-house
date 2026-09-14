const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

// ─── Token helpers ──────────────────────────────────────────────────────────

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('boletto_token');
}

export function setToken(token: string): void {
  localStorage.setItem('boletto_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('boletto_token');
}

// ─── Core request helper ────────────────────────────────────────────────────

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  noAuth?: boolean;
}

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(status: number, data: Record<string, unknown>) {
    super((data.message as string) || `API error ${status}`);
    this.status = status;
    this.data = data;
  }

  get validationErrors(): Record<string, string[]> | undefined {
    return this.data.errors as Record<string, string[]> | undefined;
  }
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, noAuth = false } = options;

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (!noAuth) {
    const token = getToken();
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  let data: Record<string, unknown>;
  try {
    data = await response.json();
  } catch {
    data = { message: 'Terjadi kesalahan pada server.' };
  }

  if (!response.ok) {
    // On 401, clear auth state
    if (response.status === 401) {
      clearToken();
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    throw new ApiError(response.status, data);
  }

  return data as T;
}

// ─── Public API methods ─────────────────────────────────────────────────────

export const api = {
  get<T>(endpoint: string, noAuth = false) {
    return request<T>(endpoint, { method: 'GET', noAuth });
  },

  post<T>(endpoint: string, body?: unknown, noAuth = false) {
    return request<T>(endpoint, { method: 'POST', body, noAuth });
  },

  put<T>(endpoint: string, body?: unknown) {
    return request<T>(endpoint, { method: 'PUT', body });
  },

  patch<T>(endpoint: string, body?: unknown) {
    return request<T>(endpoint, { method: 'PATCH', body });
  },

  delete<T>(endpoint: string) {
    return request<T>(endpoint, { method: 'DELETE' });
  },
};
