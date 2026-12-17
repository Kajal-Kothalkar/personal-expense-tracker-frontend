import type { UserProfile } from '../types';

const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const USER_KEY = 'auth_user';

export function getAccessToken(): string | null {
  try {
    return sessionStorage.getItem(ACCESS_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    return sessionStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

export function setTokens(accessToken: string, refreshToken: string): void {
  sessionStorage.setItem(ACCESS_KEY, accessToken);
  sessionStorage.setItem(REFRESH_KEY, refreshToken);
}

export function isSessionActive(): boolean {
  return Boolean(getAccessToken());
}

export function persistSession(
  user: Pick<UserProfile, 'name' | 'email' | 'id'>,
  accessToken: string,
  refreshToken: string,
): void {
  setTokens(accessToken, refreshToken);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function readSessionUser(): Pick<UserProfile, 'name' | 'email' | 'id'> | null {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Pick<UserProfile, 'name' | 'email' | 'id'>;
    if (!parsed || typeof parsed.email !== 'string') return null;
    return {
      id: typeof parsed.id === 'string' ? parsed.id : '',
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: parsed.email,
    };
  } catch {
    return null;
  }
}