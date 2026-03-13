import { authApi } from '../api/auth';
import { getJwtExpiry } from '../utils/jwt';
import { logger } from '../utils/logger';

const REFRESH_BUFFER_SECONDS = 120;

let proactiveRefreshTimerId: ReturnType<typeof setTimeout> | null = null;

export function clearProactiveRefreshTimer(): void {
  if (proactiveRefreshTimerId === null) return;
  clearTimeout(proactiveRefreshTimerId);
  proactiveRefreshTimerId = null;
}

export function getRefreshDelayMs(accessToken: string): number | null {
  const exp = getJwtExpiry(accessToken);
  if (exp === null) return null;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const delaySeconds = exp - nowSeconds - REFRESH_BUFFER_SECONDS;
  if (delaySeconds <= 0) return null;
  return delaySeconds * 1000;
}

export interface AuthRefreshState {
  getRefreshToken: () => string | null;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
}

export function scheduleRefreshFromStore(
  accessToken: string,
  state: AuthRefreshState
): void {
  clearProactiveRefreshTimer();
  const delayMs = getRefreshDelayMs(accessToken);
  if (delayMs === null || delayMs <= 0) return;
  proactiveRefreshTimerId = setTimeout(() => {
    proactiveRefreshTimerId = null;
    runProactiveRefresh(state);
  }, delayMs);
}

async function runProactiveRefresh(state: AuthRefreshState): Promise<void> {
  const refreshToken = state.getRefreshToken();
  if (!refreshToken) return;
  try {
    const newAccessToken = await authApi.refreshToken(
      refreshToken,
      state.setTokens
    );
    if (newAccessToken === null) {
      await state.logout();
    }
  } catch (e) {
    logger.apiError('proactive token refresh', e);
    await state.logout();
  }
}
