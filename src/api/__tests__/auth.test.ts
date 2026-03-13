import { authApi, setRefreshClient } from '../auth';

const mockLoggerApiError = jest.fn();
const mockRefreshPost = jest.fn();

jest.mock('../client', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

jest.mock('../../utils/logger', () => ({
  logger: {
    apiError: (ctx: string, err: unknown) => mockLoggerApiError(ctx, err),
  },
}));

describe('authApi.refreshToken', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setRefreshClient({ post: mockRefreshPost });
  });

  it('calls onTokensRefreshed with new tokens and returns access token on success', async () => {
    mockRefreshPost.mockResolvedValue({
      data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
    });
    const onTokensRefreshed = jest.fn().mockResolvedValue(undefined);
    const result = await authApi.refreshToken('old-refresh', onTokensRefreshed);
    expect(result).toBe('new-access');
    expect(onTokensRefreshed).toHaveBeenCalledTimes(1);
    expect(onTokensRefreshed).toHaveBeenCalledWith('new-access', 'new-refresh');
    expect(mockRefreshPost).toHaveBeenCalledWith('/auth/refresh', {
      refreshToken: 'old-refresh',
      expiresInMins: 30,
    });
  });

  it('returns null and does not call onTokensRefreshed when request throws', async () => {
    mockRefreshPost.mockRejectedValue(new Error('Network error'));
    const onTokensRefreshed = jest.fn();
    const result = await authApi.refreshToken('old-refresh', onTokensRefreshed);
    expect(result).toBeNull();
    expect(onTokensRefreshed).not.toHaveBeenCalled();
    expect(mockLoggerApiError).toHaveBeenCalledWith('token refresh', expect.any(Error));
  });

  it('returns null when API returns error response', async () => {
    mockRefreshPost.mockRejectedValue({ response: { status: 401 } });
    const onTokensRefreshed = jest.fn();
    const result = await authApi.refreshToken('invalid', onTokensRefreshed);
    expect(result).toBeNull();
    expect(onTokensRefreshed).not.toHaveBeenCalled();
  });
});
