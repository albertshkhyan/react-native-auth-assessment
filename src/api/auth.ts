import axios from 'axios';
import { apiClient } from './client';
import { logger } from '../utils/logger';
import type {
  AuthLoginRequest,
  AuthLoginResponse,
  AuthRefreshRequest,
  AuthRefreshResponse,
  RegisterUserRequest,
  User,
} from '../types/api';

const BASE_URL = 'https://dummyjson.com';

const defaultRefreshClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

let refreshClient: Pick<typeof defaultRefreshClient, 'post'> = defaultRefreshClient;

export function setRefreshClient(
  client: Pick<typeof defaultRefreshClient, 'post'>
): void {
  refreshClient = client;
}

const DEFAULT_EXPIRES_MINS = 30;

function logAxiosError(context: string, err: unknown): void {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as { response?: { status?: number; data?: unknown } }).response;
    if (res)
      logger.warn(
        `[REQUEST] ${context} response status=${res.status} data=${JSON.stringify(res.data ?? {})}`
      );
  }
  logger.apiError(context, err);
}

export const authApi = {
  async login(payload: AuthLoginRequest): Promise<AuthLoginResponse> {
    try {
      const { data } = await apiClient.post<AuthLoginResponse>('/auth/login', {
        ...payload,
        expiresInMins: payload.expiresInMins ?? DEFAULT_EXPIRES_MINS,
      });
      return data;
    } catch (e) {
      logAxiosError('authApi.login', e);
      throw e;
    }
  },

  async register(payload: RegisterUserRequest): Promise<User> {
    try {
      const { data } = await apiClient.post<User>('/user/add', payload);
      return data;
    } catch (e) {
      logAxiosError('authApi.register', e);
      throw e;
    }
  },

  async refreshToken(
    refreshToken: string,
    onTokensRefreshed: (accessToken: string, refreshToken: string) => Promise<void>
  ): Promise<string | null> {
    try {
      const { data } = await refreshClient.post<AuthRefreshResponse>('/auth/refresh', {
        refreshToken,
        expiresInMins: DEFAULT_EXPIRES_MINS,
      } satisfies AuthRefreshRequest);
      await onTokensRefreshed(data.accessToken, data.refreshToken);
      return data.accessToken;
    } catch (e) {
      logger.apiError('token refresh', e);
      return null;
    }
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },
};
