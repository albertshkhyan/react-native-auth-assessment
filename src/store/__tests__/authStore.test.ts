import { useAuthStore } from '../authStore';
import * as authSession from '../auth.session';
import * as authRefresh from '../auth.refresh';
import { authApi } from '../../api/auth';

jest.mock('../auth.session');
jest.mock('../auth.refresh');
jest.mock('../../api/auth', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    me: jest.fn(),
    refreshToken: jest.fn(),
  },
}));
jest.mock('../../utils/logger', () => ({
  logger: { apiError: jest.fn() },
}));

const mockGetStoredTokens = authSession.getStoredTokens as jest.MockedFunction<
  typeof authSession.getStoredTokens
>;
const mockSetStoredTokens = authSession.setStoredTokens as jest.MockedFunction<
  typeof authSession.setStoredTokens
>;
const mockClearStoredTokens = authSession.clearStoredTokens as jest.MockedFunction<
  typeof authSession.clearStoredTokens
>;
const mockScheduleRefresh = authRefresh.scheduleRefreshFromStore as jest.MockedFunction<
  typeof authRefresh.scheduleRefreshFromStore
>;
const mockClearTimer = authRefresh.clearProactiveRefreshTimer as jest.MockedFunction<
  typeof authRefresh.clearProactiveRefreshTimer
>;

describe('authStore', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    mockGetStoredTokens.mockResolvedValue({ accessToken: null, refreshToken: null });
    mockSetStoredTokens.mockResolvedValue(undefined);
    mockClearStoredTokens.mockResolvedValue(undefined);
    await useAuthStore.getState().logout();
  });

  describe('setTokens', () => {
    it('persists tokens and updates state then schedules proactive refresh', async () => {
      const accessToken = 'access-1';
      const refreshToken = 'refresh-1';
      await useAuthStore.getState().setTokens(accessToken, refreshToken);
      expect(mockSetStoredTokens).toHaveBeenCalledWith(accessToken, refreshToken);
      expect(useAuthStore.getState().accessToken).toBe(accessToken);
      expect(useAuthStore.getState().refreshToken).toBe(refreshToken);
      expect(mockScheduleRefresh).toHaveBeenCalledWith(
        accessToken,
        expect.objectContaining({
          getRefreshToken: expect.any(Function),
          setTokens: expect.any(Function),
          logout: expect.any(Function),
        })
      );
    });
  });

  describe('logout', () => {
    it('clears proactive timer, clears storage, and resets auth state', async () => {
      mockSetStoredTokens.mockResolvedValue(undefined);
      useAuthStore.setState({
        accessToken: 'a',
        refreshToken: 'r',
        user: { id: 1, username: 'u', email: 'e', firstName: 'f', lastName: 'l' },
      });
      await useAuthStore.getState().logout();
      expect(mockClearTimer).toHaveBeenCalled();
      expect(mockClearStoredTokens).toHaveBeenCalled();
      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().refreshToken).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
    });
  });

  describe('hydrate', () => {
    it('does nothing and sets isHydrated when no stored tokens', async () => {
      mockGetStoredTokens.mockResolvedValue({ accessToken: null, refreshToken: null });
      await useAuthStore.getState().hydrate();
      expect(useAuthStore.getState().isHydrated).toBe(true);
      expect(mockScheduleRefresh).not.toHaveBeenCalled();
      expect(authApi.me).not.toHaveBeenCalled();
    });

    it('restores tokens, schedules refresh, fetches user and sets isHydrated when bootstrap succeeds', async () => {
      const accessToken = 'stored-access';
      const refreshToken = 'stored-refresh';
      const user = {
        id: 1,
        username: 'user',
        email: 'u@e.com',
        firstName: 'First',
        lastName: 'Last',
      };
      mockGetStoredTokens.mockResolvedValue({ accessToken, refreshToken });
      (authApi.me as jest.Mock).mockResolvedValue(user);
      await useAuthStore.getState().hydrate();
      expect(useAuthStore.getState().accessToken).toBe(accessToken);
      expect(useAuthStore.getState().refreshToken).toBe(refreshToken);
      expect(useAuthStore.getState().user).toEqual(user);
      expect(useAuthStore.getState().isHydrated).toBe(true);
      expect(mockScheduleRefresh).toHaveBeenCalledWith(
        accessToken,
        expect.any(Object)
      );
      expect(authApi.me).toHaveBeenCalled();
    });

    it('calls logout and sets isHydrated when stored tokens exist but auth/me fails', async () => {
      mockGetStoredTokens.mockResolvedValue({
        accessToken: 'a',
        refreshToken: 'r',
      });
      (authApi.me as jest.Mock).mockRejectedValue(new Error('Unauthorized'));
      await useAuthStore.getState().hydrate();
      expect(mockClearStoredTokens).toHaveBeenCalled();
      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().refreshToken).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().isHydrated).toBe(true);
    });

    it('does not schedule refresh when only one of access or refresh token is missing', async () => {
      mockGetStoredTokens.mockResolvedValue({
        accessToken: 'a',
        refreshToken: null,
      });
      await useAuthStore.getState().hydrate();
      expect(mockScheduleRefresh).not.toHaveBeenCalled();
      expect(useAuthStore.getState().isHydrated).toBe(true);
    });
  });

  describe('login', () => {
    it('calls auth API, then setTokens and sets user', async () => {
      const loginResponse = {
        id: 1,
        username: 'u',
        email: 'e',
        firstName: 'f',
        lastName: 'l',
        accessToken: 'at',
        refreshToken: 'rt',
      };
      (authApi.login as jest.Mock).mockResolvedValue(loginResponse);
      await useAuthStore.getState().login('u', 'p');
      expect(authApi.login).toHaveBeenCalledWith({ username: 'u', password: 'p' });
      expect(mockSetStoredTokens).toHaveBeenCalledWith('at', 'rt');
      expect(useAuthStore.getState().user).toEqual(loginResponse);
    });
  });
});
