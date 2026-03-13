import { BACKGROUND_LOCK_AFTER_MS } from './constants';

let backgroundedAt: number | null = null;

export function recordBackground(): void {
  backgroundedAt = Date.now();
}

export function shouldRequireReauth(): boolean {
  if (backgroundedAt === null) return false;
  const elapsed = Date.now() - backgroundedAt;
  backgroundedAt = null;
  return elapsed >= BACKGROUND_LOCK_AFTER_MS;
}

export function clearBackgroundTimestamp(): void {
  backgroundedAt = null;
}
