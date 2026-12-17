// Browser sessions use HttpOnly cookies over the same-origin Next API proxy.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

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


/** Requests that must not trigger the "session expired" redirect. */
const AUTH_URLS = ['/auth/login', '/auth/refresh', '/auth/register'];

function clearSession() {
  // HttpOnly auth cookies are cleared by the API logout endpoint.
}

let sessionExpiredRedirecting = false;

function errorMessageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/**
 * Builds a hint for a failed fetch. The browser reports CORS blocks and
 * unreachable servers as the same TypeError, so log the origins as well.
 */
function networkErrorHint(targetUrl: string): string {
  if (typeof window === 'undefined') return '';
  try {
    const target = new URL(targetUrl, window.location.origin);
    if (target.origin !== window.location.origin) {
      return ` Cross-origin request from ${window.location.origin} to ${target.origin}. Check that the API CORS allowed origins include ${window.location.origin}.`;
    }
    return ` Same-origin request to ${target.origin}. Check that the API proxy or server is running.`;
  } catch {
    return '';
  }
}

function handleExpiredSession(url: string) {
  if (typeof window === 'undefined') return;
  if (isAuthUrl(url)) return;
  if (sessionExpiredRedirecting) return;
  sessionExpiredRedirecting = true;
  console.error(`[API] Session expired while calling ${url}. Redirecting to /login.`);
  clearSession();
  if (window.location.pathname !== '/login') {
    window.location.assign('/login');
  } else {
    sessionExpiredRedirecting = false;
  }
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

function isAuthUrl(url: string) {
  return AUTH_URLS.some((authUrl) => url.startsWith(authUrl));
}

async function refreshAccessToken(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const refreshUrl = `${API_BASE_URL}/auth/refresh`;
  try {
    const response = await fetch(refreshUrl, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-FixTrack-Auth': 'cookie' },
      body: JSON.stringify({}),
    });
    if (!response.ok) {
      console.error(`[API] Token refresh failed. POST ${refreshUrl} returned HTTP ${response.status}.`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      `[API] Token refresh request failed. POST ${refreshUrl}. ${errorMessageOf(error)}.${networkErrorHint(refreshUrl)}`,
      error,
    );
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
  // A multipart upload sets its own boundary, so the JSON content type must
  // not be sent with it.
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const config: RequestInit = {
    method,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      'X-FixTrack-Auth': 'cookie',
      ...headers,
    },
  };

  if (body !== undefined && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const targetUrl = `${API_BASE_URL}${url}`;
  let response: Response;
  try {
    response = await fetch(targetUrl, config);
  } catch (error) {
    console.error(
      `[API] Request failed with a network error. ${method} ${targetUrl}. ${errorMessageOf(error)}.${networkErrorHint(targetUrl)}`,
      error,
    );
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
    const errorData = await response.json().catch((parseError) => {
      console.error(
        `[API] Could not parse the error response. ${method} ${targetUrl} (HTTP ${response.status}). ${errorMessageOf(parseError)}`,
      );
      return {};
    });
    const rawMessage = errorData?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || `HTTP ${response.status}`;
    console.error(
      `[API] Request failed. ${method} ${targetUrl} returned HTTP ${response.status}: ${message}`,
      errorData,
    );
    throw {
      message,
      status: response.status,
      data: errorData,
    } satisfies ApiError;
  }

  if (response.status === 204) {
    return { data: {} as T, status: response.status, statusText: response.statusText };
  }

  const data = await response.json().catch((parseError) => {
    console.error(
      `[API] Could not parse the response. ${method} ${targetUrl} (HTTP ${response.status}). ${errorMessageOf(parseError)}`,
    );
    return {};
  });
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
