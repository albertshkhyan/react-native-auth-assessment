export function isNetworkError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: string }).code;
    if (code === 'ERR_NETWORK' || code === 'ECONNABORTED') return true;
  }
  if (error instanceof Error) {
    const msg = error.message?.toLowerCase() ?? '';
    if (msg.includes('network') || msg.includes('network request failed')) return true;
  }
  return false;
}
