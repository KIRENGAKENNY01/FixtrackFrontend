import { api } from './client';
import type { AuthResult, PublicUser } from './types';

let currentUser: PublicUser | null = null;

export async function login(email: string, password: string): Promise<PublicUser> {
  const response = await api.post<AuthResult>('/auth/login', { email, password });
  currentUser = response.data.user;
  return response.data.user;
}

export async function refreshSession(): Promise<PublicUser | null> {
  if (typeof window === 'undefined') return null;
  try {
    const response = await api.post<{ user: PublicUser }>('/auth/refresh', {});
    currentUser = response.data.user;
    return currentUser;
  } catch (error) {
    console.error(
      `[Auth] Could not restore the session. ${error instanceof Error ? error.message : String(error)}`,
      error,
    );
    logout();
    return null;
  }
}

/**
 * Clears the local session and revokes the refresh token on the server.
 * The API call is best effort: a network failure must not stop the sign-out.
 */
export function logout() {
  void api.post('/auth/logout', {}).catch((error) => {
    console.error(
      `[Auth] Could not revoke the session on the server. ${error instanceof Error ? error.message : String(error)}`,
      error,
    );
  });
  currentUser = null;
}

/** Reads the current profile from the API and refreshes the stored copy. */
export async function fetchCurrentUser(): Promise<PublicUser | null> {
  const response = await api.get<PublicUser>('/auth/me');
  currentUser = response.data;
  return currentUser;
}

export function getStoredUser(): PublicUser | null {
  return currentUser;
}

export function setCurrentUser(user: PublicUser | null) { currentUser = user; }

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
