// API client using native fetch (axios is blocked by NVM security).
// One place for the base URL, the bearer token and error handling.

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export interface ApiResponse<T> {
  data: T;
  status: number;
  statusText: string;
}

export interface ApiError {
  message: string;
  status: number;
  data?: any;
}

const TOKEN_KEY = 'fixtrack_token';
const USER_KEY = 'fixtrack_user';
const ROLE_KEY = 'fixtrack_user_role';
const EMAIL_KEY = 'fixtrack_user_email';

/** Requests that must not trigger the "session expired" redirect. */
const AUTH_URLS = ['/auth/login', '/auth/refresh', '/auth/register'];

function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(EMAIL_KEY);
}

let sessionExpiredRedirecting = false;

function handleExpiredSession(url: string) {
  if (typeof window === 'undefined') return;
  if (isAuthUrl(url)) return;
  if (sessionExpiredRedirecting) return;
  sessionExpiredRedirecting = true;
  clearSession();
  if (window.location.pathname !== '/login') {
    window.location.assign('/login');
  } else {
    sessionExpiredRedirecting = false;
  }
}

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearAuthToken() {
  clearSession();
}

function buildQueryString(params?: Record<string, unknown>) {
  if (!params) return '';
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.append(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

const REFRESH_KEY = 'fixtrack_refresh_token';

function isAuthUrl(url: string) {
  return AUTH_URLS.some((authUrl) => url.startsWith(authUrl));
}

/**
 * Spends the stored refresh token for a new pair. Returns false when there is
 * no refresh token or the API refuses it, so the caller falls back to sign-in.
 */
async function refreshAccessToken(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return false;
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) return false;
    const data = await response.json();
    if (!data?.accessToken) return false;
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
    if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return true;
  } catch {
    return false;
  }
}

async function request<T>(
  method: string,
  url: string,
  body?: any,
  headers?: Record<string, string>,
  retried = false,
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  // A multipart upload sets its own boundary, so the JSON content type must
  // not be sent with it.
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const config: RequestInit = {
    method,
    // Authentication is sent explicitly as a bearer token. Do not attach
    // ambient cookies to cross-origin API requests.
    credentials: 'omit',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };

  if (body !== undefined && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${url}`, config);
  } catch {
    throw {
      message: 'The server could not be reached. Check that the API is running.',
      status: 0,
    } satisfies ApiError;
  }

  // An expired access token is renewed once, then the request is repeated.
  if (response.status === 401 && !retried && !isAuthUrl(url)) {
    if (await refreshAccessToken()) {
      return request<T>(method, url, body, headers, true);
    }
  }

  if (response.status === 401) {
    handleExpiredSession(url);
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const rawMessage = errorData?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || `HTTP ${response.status}`;
    throw {
      message,
      status: response.status,
      data: errorData,
    } satisfies ApiError;
  }

  if (response.status === 204) {
    return { data: {} as T, status: response.status, statusText: response.statusText };
  }

  const data = await response.json().catch(() => ({}));
  return {
    data: data as T,
    status: response.status,
    statusText: response.statusText,
  };
}

export const api = {
  get: <T = any>(url: string, params?: Record<string, unknown>) =>
    request<T>('GET', `${url}${buildQueryString(params)}`),
  post: <T = any>(url: string, body?: any) => request<T>('POST', url, body),
  put: <T = any>(url: string, body?: any) => request<T>('PUT', url, body),
  patch: <T = any>(url: string, body?: any) => request<T>('PATCH', url, body),
  delete: <T = any>(url: string) => request<T>('DELETE', url),
};

export default api;
