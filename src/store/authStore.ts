import { create } from 'zustand';
import { authApi } from '../api/auth';
import { configureAuth } from '../api/client';
import {
  clearProactiveRefreshTimer,
  scheduleRefreshFromStore,
  type AuthRefreshState,
} from './auth.refresh';
import {
  clearStoredAccessToken,
  clearStoredTokens,
  getStoredTokens,
  setStoredTokens,
} from './auth.session';
import { logger } from '../utils/logger';
import type { User } from '../types/api';

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  setUser: (user: User) => void;
  login: (username: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
  invalidateRefreshTokenForTest: () => Promise<void>;
  invalidateAccessTokenForTest: () => Promise<void>;
}

function getRefreshState(get: () => AuthState): AuthRefreshState {
  return {
    getRefreshToken: () => get().refreshToken,
    setTokens: get().setTokens,
    logout: get().logout,
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isHydrated: false,

  setTokens: async (accessToken, refreshToken) => {
    await setStoredTokens(accessToken, refreshToken);
    set({ accessToken, refreshToken });
    scheduleRefreshFromStore(accessToken, getRefreshState(get));
  },

  setUser: (user) => set({ user }),

  login: async (username, password) => {
    try {
      const res = await authApi.login({ username, password });
      await get().setTokens(res.accessToken, res.refreshToken);
      set({ user: res });
    } catch (e) {
      logger.warn('[STORE] authStore.login failed', e);
      throw e;
    }
  },

  register: async (payload) => {
    try {
      await authApi.register(payload);
      await get().login('emilys', 'emilyspass');
    } catch (e) {
      logger.warn('[STORE] authStore.register failed', e);
      throw e;
    }
  },

  logout: async () => {
    clearProactiveRefreshTimer();
    await clearStoredTokens();
    set({ user: null, accessToken: null, refreshToken: null });
  },

  invalidateRefreshTokenForTest: async () => {
    clearProactiveRefreshTimer();
    await clearStoredTokens();
    set({ user: null, accessToken: null, refreshToken: null });
  },

  invalidateAccessTokenForTest: async () => {
    clearProactiveRefreshTimer();
    await clearStoredAccessToken();
    set({ accessToken: null });
  },

  hydrate: async () => {
    const { accessToken, refreshToken } = await getStoredTokens();
    if (!accessToken || !refreshToken) {
      set({ isHydrated: true });
      return;
    }
    set({ accessToken, refreshToken });
    scheduleRefreshFromStore(accessToken, getRefreshState(get));
    try {
      const user = await authApi.me();
      set({ user });
    } catch (e) {
      logger.apiError('hydrate auth/me', e);
      await get().logout();
    }
    set({ isHydrated: true });
  },
}));

export function initAuthClient(): void {
  const getAccessToken = () =>
    Promise.resolve(useAuthStore.getState().accessToken);
  const getRefreshToken = () =>
    Promise.resolve(useAuthStore.getState().refreshToken);
  const setTokens = useAuthStore.getState().setTokens;
  const logout = () => useAuthStore.getState().logout();
  configureAuth(getAccessToken, getRefreshToken, setTokens, logout);
}

export const isAuthenticated = (): boolean =>
  Boolean(
    useAuthStore.getState().accessToken && useAuthStore.getState().user
  );
