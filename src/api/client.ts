import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = 'https://dummyjson.com';

export type TokenGetter = () => Promise<string | null>;
export type RefreshTokenGetter = () => Promise<string | null>;
export type OnTokensRefreshed = (accessToken: string, refreshToken: string) => Promise<void>;
export type OnRefreshFailed = () => void;

let tokenGetter: TokenGetter | null = null;
let refreshTokenGetter: RefreshTokenGetter | null = null;
let onTokensRefreshed: OnTokensRefreshed | null = null;
let onRefreshFailed: OnRefreshFailed | null = null;

let refreshPromise: Promise<string | null> | null = null;

export function configureAuth(
  getToken: TokenGetter,
  getRefreshToken: RefreshTokenGetter,
  setTokens: OnTokensRefreshed,
  logout: OnRefreshFailed
): void {
  tokenGetter = getToken;
  refreshTokenGetter = getRefreshToken;
  onTokensRefreshed = setTokens;
  onRefreshFailed = logout;
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = tokenGetter ? await tokenGetter() : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (!onTokensRefreshed || !onRefreshFailed) {
      return Promise.reject(error);
    }

    const doRefresh = async (): Promise<string | null> => {
      const refreshToken = refreshTokenGetter ? await refreshTokenGetter() : null;
      if (!refreshToken || !onTokensRefreshed) return null;
      const { authApi } = await import('./auth');
      return authApi.refreshToken(refreshToken, onTokensRefreshed);
    };

    if (!refreshPromise) {
      refreshPromise = doRefresh();
    }

    let newAccessToken: string | null = null;
    try {
      newAccessToken = await refreshPromise;
    } finally {
      refreshPromise = null;
    }

    if (!newAccessToken) {
      onRefreshFailed();
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    return apiClient(originalRequest);
  }
);
