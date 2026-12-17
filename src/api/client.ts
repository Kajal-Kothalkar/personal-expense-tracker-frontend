import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '../utils/authSession';

const baseURL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

const PUBLIC_AUTH_PATHS = new Set([
  '/auth/register',
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
]);

function requestPath(url: string | undefined): string {
  if (!url) return '';
  const withoutQuery = url.split('?')[0] ?? url;
  if (withoutQuery.startsWith('http')) {
    try {
      const pathname = new URL(withoutQuery).pathname;
      return pathname.replace(/^\/api\/v1/, '') || pathname;
    } catch {
      return withoutQuery;
    }
  }
  return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
}

function isPublicAuthRequest(url: string | undefined): boolean {
  const path = requestPath(url);
  return PUBLIC_AUTH_PATHS.has(path);
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !isPublicAuthRequest(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const { data } = await axios.post<{
      access_token: string;
      refresh_token: string;
    }>(`${baseURL}/auth/refresh`, { refreshToken }, {
      headers: { 'Content-Type': 'application/json' },
    });
    setTokens(data.access_token, data.refresh_token);
    return data.access_token;
  } catch {
    clearSession();
    return null;
  }
}

function serializedRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const config = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (
      status !== 401 ||
      !config ||
      config._retry ||
      isPublicAuthRequest(config.url)
    ) {
      return Promise.reject(error);
    }

    config._retry = true;
    const newToken = await serializedRefresh();
    if (!newToken) {
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
      return Promise.reject(error);
    }

    config.headers.Authorization = `Bearer ${newToken}`;
    return api(config);
  },
);