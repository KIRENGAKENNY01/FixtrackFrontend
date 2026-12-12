import { api, getAuthToken, setAuthToken, clearAuthToken } from './client';
import type { AuthResult, PublicUser } from './types';

const USER_KEY = 'fixtrack_user';
const ROLE_KEY = 'fixtrack_user_role';
const EMAIL_KEY = 'fixtrack_user_email';
const REFRESH_KEY = 'fixtrack_refresh_token';

function storeSession(result: AuthResult) {
  setAuthToken(result.accessToken);
  if (typeof window === 'undefined') return;
  localStorage.setItem(REFRESH_KEY, result.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(result.user));
  localStorage.setItem(ROLE_KEY, result.user.role);
  localStorage.setItem(EMAIL_KEY, result.user.email);
}

export async function login(email: string, password: string): Promise<PublicUser> {
  const response = await api.post<AuthResult>('/auth/login', { email, password });
  storeSession(response.data);
  return response.data.user;
}

/** Rotates the refresh token and stores the new pair. */
export async function refreshSession(): Promise<PublicUser | null> {
  if (typeof window === 'undefined') return null;
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return null;
  try {
    const response = await api.post<AuthResult>('/auth/refresh', { refreshToken });
    storeSession(response.data);
    return response.data.user;
  } catch {
    logout();
    return null;
  }
}

/**
 * Clears the local session and revokes the refresh token on the server.
 * The API call is best effort: a network failure must not stop the sign-out.
 */
export function logout() {
  const refreshToken = typeof window !== 'undefined' ? localStorage.getItem(REFRESH_KEY) : null;
  if (getAuthToken()) {
    void api
      .post('/auth/logout', refreshToken ? { refreshToken } : {})
      .catch(() => undefined);
  }
  clearAuthToken();
  if (typeof window !== 'undefined') {
    localStorage.removeItem(REFRESH_KEY);
  }
}

/** Reads the current profile from the API and refreshes the stored copy. */
export async function fetchCurrentUser(): Promise<PublicUser | null> {
  if (!getAuthToken()) return null;
  const response = await api.get<PublicUser>('/auth/me');
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_KEY, JSON.stringify(response.data));
    localStorage.setItem(ROLE_KEY, response.data.role);
    localStorage.setItem(EMAIL_KEY, response.data.email);
  }
  return response.data;
}

export function getStoredUser(): PublicUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PublicUser;
  } catch {
    return null;
  }
}

/** Client-side role destination used by the logo and the post-login redirect. */
export function dashboardPath(role: string | null | undefined): string {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'FACILITY_MANAGER':
      return '/facility-manager/dashboard';
    case 'TECHNICIAN':
      return '/technician/dashboard';
    case 'REQUESTER':
      return '/requester/dashboard';
    default:
      return '/login';
  }
}

export function roleSegment(role: string | null | undefined): string {
  switch (role) {
    case 'ADMIN':
      return 'admin';
    case 'FACILITY_MANAGER':
      return 'facility-manager';
    case 'TECHNICIAN':
      return 'technician';
    case 'REQUESTER':
      return 'requester';
    default:
      return 'login';
  }
}
