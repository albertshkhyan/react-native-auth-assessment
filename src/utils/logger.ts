function formatError(value: unknown): string {
  if (value instanceof Error) {
    const stack = value.stack ? `\n${value.stack}` : '';
    return `${value.name}: ${value.message}${stack}`;
  }
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function log(
  level: 'warn' | 'info',
  prefix: string,
  ...args: unknown[]
): void {
  if (!__DEV__) return;
  const parts = args.map((a) => (a instanceof Error ? formatError(a) : a));
  if (level === 'warn') console.warn(`[${prefix}]`, ...parts);
  else console.info(`[${prefix}]`, ...parts);
}

export const logger = {
  error(value: unknown): void {
    if (!__DEV__) return;
    if (value instanceof Error) {
      console.error(`[ERROR]`, value.message, value.stack ?? '');
      return;
    }
    console.error(`[ERROR]`, typeof value === 'string' ? value : formatError(value));
  },

  warn(message: string, ...rest: unknown[]): void {
    log('warn', 'WARN', message, ...rest);
  },

  info(message: string, ...rest: unknown[]): void {
    log('info', 'INFO', message, ...rest);
  },

  apiError(context: string, error: unknown): void {
    if (!__DEV__) return;
    const body = error instanceof Error ? formatError(error) : String(error);
    console.error(`[ERROR] ${context}\n${body}`);
  },
};
