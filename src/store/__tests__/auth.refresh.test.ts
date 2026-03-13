import {
  clearProactiveRefreshTimer,
  getRefreshDelayMs,
  scheduleRefreshFromStore,
  type AuthRefreshState,
} from '../auth.refresh';

const mockGetJwtExpiry = jest.fn();
const mockRefreshToken = jest.fn();
const mockLoggerApiError = jest.fn();
const mockLoggerInfo = jest.fn();

jest.mock('../../utils/jwt', () => ({
  getJwtExpiry: (token: string) => mockGetJwtExpiry(token),
}));

jest.mock('../../api/auth', () => ({
  authApi: {
    refreshToken: (refreshToken: string, onTokens: (a: string, r: string) => Promise<void>) =>
      mockRefreshToken(refreshToken, onTokens),
  },
}));

jest.mock('../../utils/logger', () => ({
  logger: {
    apiError: (ctx: string, err: unknown) => mockLoggerApiError(ctx, err),
    info: (...args: unknown[]) => mockLoggerInfo(...args),
  },
}));

function createMockState(overrides: Partial<AuthRefreshState> = {}): AuthRefreshState {
  return {
    getRefreshToken: jest.fn(),
    setTokens: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('auth.refresh', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearProactiveRefreshTimer();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('getRefreshDelayMs', () => {
    it('returns null when JWT has no exp', () => {
      mockGetJwtExpiry.mockReturnValue(null);
      expect(getRefreshDelayMs('any-token')).toBeNull();
      expect(mockGetJwtExpiry).toHaveBeenCalledWith('any-token');
    });

    it('returns null when token is already expired (delay would be <= 0)', () => {
      const nowSeconds = Math.floor(Date.now() / 1000);
      mockGetJwtExpiry.mockReturnValue(nowSeconds + 60);
      expect(getRefreshDelayMs('token')).toBeNull();
    });

    it('returns null when token expiry is inside buffer window', () => {
      const nowSeconds = Math.floor(Date.now() / 1000);
      mockGetJwtExpiry.mockReturnValue(nowSeconds + 119);
      expect(getRefreshDelayMs('token')).toBeNull();
    });

    it('returns positive ms when expiry is after buffer', () => {
      const nowSeconds = Math.floor(Date.now() / 1000);
      const exp = nowSeconds + 300;
      mockGetJwtExpiry.mockReturnValue(exp);
      const delay = getRefreshDelayMs('token');
      expect(delay).toBe((300 - 120) * 1000);
    });
  });

  describe('clearProactiveRefreshTimer', () => {
    it('clears existing timer so callback never runs', () => {
      mockGetJwtExpiry.mockReturnValue(Math.floor(Date.now() / 1000) + 300);
      const state = createMockState();
      scheduleRefreshFromStore('token', state);
      clearProactiveRefreshTimer();
      jest.advanceTimersByTime(200_000);
      expect(mockRefreshToken).not.toHaveBeenCalled();
    });

    it('is idempotent when no timer is set', () => {
      expect(() => clearProactiveRefreshTimer()).not.toThrow();
      clearProactiveRefreshTimer();
    });
  });

  describe('scheduleRefreshFromStore', () => {
    it('clears previous timer before scheduling a new one', () => {
      const exp = Math.floor(Date.now() / 1000) + 500;
      mockGetJwtExpiry.mockReturnValue(exp);
      const state = createMockState({ getRefreshToken: () => 'rt1' });
      scheduleRefreshFromStore('t1', state);
      scheduleRefreshFromStore('t2', state);
      jest.advanceTimersByTime(400_000);
      expect(mockRefreshToken).toHaveBeenCalledTimes(1);
      expect(mockRefreshToken).toHaveBeenCalledWith('rt1', expect.any(Function));
    });

    it('does not schedule when getRefreshDelayMs returns null', () => {
      mockGetJwtExpiry.mockReturnValue(null);
      const state = createMockState();
      scheduleRefreshFromStore('token', state);
      jest.advanceTimersByTime(999_999);
      expect(mockRefreshToken).not.toHaveBeenCalled();
    });

    it('does not schedule when delay is <= 0', () => {
      mockGetJwtExpiry.mockReturnValue(Math.floor(Date.now() / 1000) + 50);
      const state = createMockState();
      scheduleRefreshFromStore('token', state);
      jest.advanceTimersByTime(999_999);
      expect(mockRefreshToken).not.toHaveBeenCalled();
    });

    it('schedules timer and invokes refresh when timer fires', async () => {
      const exp = Math.floor(Date.now() / 1000) + 300;
      mockGetJwtExpiry.mockReturnValue(exp);
      const setTokens = jest.fn().mockResolvedValue(undefined);
      const state = createMockState({
        getRefreshToken: () => 'refresh-token',
        setTokens,
      });
      mockRefreshToken.mockImplementation(async (_rt, onTokens) => {
        await onTokens('new-access', 'new-refresh');
        return 'new-access';
      });
      scheduleRefreshFromStore('access', state);
      jest.advanceTimersByTime((300 - 120) * 1000);
      await Promise.resolve();
      await Promise.resolve();
      expect(mockRefreshToken).toHaveBeenCalledWith('refresh-token', setTokens);
      expect(setTokens).toHaveBeenCalledWith('new-access', 'new-refresh');
    });
  });

  describe('proactive refresh callback behavior', () => {
    it('when timer fires and refresh succeeds, setTokens is called with new token', async () => {
      const exp = Math.floor(Date.now() / 1000) + 400;
      mockGetJwtExpiry.mockReturnValue(exp);
      const setTokens = jest.fn().mockResolvedValue(undefined);
      const state = createMockState({
        getRefreshToken: () => 'rt',
        setTokens,
      });
      mockRefreshToken.mockImplementation(async (_rt, onTokens) => {
        await onTokens('new-access', 'new-refresh');
        return 'new-access';
      });
      scheduleRefreshFromStore('old', state);
      jest.advanceTimersByTime((400 - 120) * 1000);
      await Promise.resolve();
      await Promise.resolve();
      expect(setTokens).toHaveBeenCalledWith('new-access', 'new-refresh');
    });

    it('when timer fires and refresh returns null, logout is called', async () => {
      const exp = Math.floor(Date.now() / 1000) + 400;
      mockGetJwtExpiry.mockReturnValue(exp);
      const logout = jest.fn().mockResolvedValue(undefined);
      const state = createMockState({
        getRefreshToken: () => 'rt',
        logout,
      });
      mockRefreshToken.mockResolvedValue(null);
      scheduleRefreshFromStore('old', state);
      jest.advanceTimersByTime((400 - 120) * 1000);
      await Promise.resolve();
      await Promise.resolve();
      expect(logout).toHaveBeenCalled();
    });

    it('when timer fires and refresh throws, logout is called', async () => {
      const exp = Math.floor(Date.now() / 1000) + 400;
      mockGetJwtExpiry.mockReturnValue(exp);
      const logout = jest.fn().mockResolvedValue(undefined);
      const state = createMockState({
        getRefreshToken: () => 'rt',
        logout,
      });
      mockRefreshToken.mockRejectedValue(new Error('Network error'));
      scheduleRefreshFromStore('old', state);
      jest.advanceTimersByTime((400 - 120) * 1000);
      await Promise.resolve();
      await Promise.resolve();
      expect(mockLoggerApiError).toHaveBeenCalledWith('proactive token refresh', expect.any(Error));
      expect(logout).toHaveBeenCalled();
    });

    it('when no refresh token exists, refresh API is not called and logout is not called', async () => {
      const exp = Math.floor(Date.now() / 1000) + 400;
      mockGetJwtExpiry.mockReturnValue(exp);
      const logout = jest.fn().mockResolvedValue(undefined);
      const state = createMockState({
        getRefreshToken: () => null,
        logout,
      });
      scheduleRefreshFromStore('old', state);
      jest.advanceTimersByTime((400 - 120) * 1000);
      await Promise.resolve();
      await Promise.resolve();
      expect(mockRefreshToken).not.toHaveBeenCalled();
      expect(logout).not.toHaveBeenCalled();
    });
  });
});
