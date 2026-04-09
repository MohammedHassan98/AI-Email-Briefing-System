import { env } from '../../config/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[env.logLevel];
}

function formatMessage(level: LogLevel, message: string, details?: unknown): string {
  const timestamp = new Date().toISOString();
  const levelTag = level.toUpperCase().padEnd(5);
  let formatted = `[${timestamp}] ${levelTag} ${message}`;

  if (details !== undefined) {
    if (details instanceof Error) {
      formatted += `\n${details.stack || details.message}`;
    } else if (typeof details === 'object' && details !== null) {
      formatted += `\n${JSON.stringify(details, null, 2)}`;
    } else {
      formatted += `\n${details}`;
    }
  }

  return formatted;
}

export const logger = {
  debug(message: string, details?: unknown) {
    if (shouldLog('debug')) {
      console.debug(formatMessage('debug', message, details));
    }
  },

  info(message: string, details?: unknown) {
    if (shouldLog('info')) {
      console.info(formatMessage('info', message, details));
    }
  },

  warn(message: string, details?: unknown) {
    if (shouldLog('warn')) {
      console.warn(formatMessage('warn', message, details));
    }
  },

  error(message: string, details?: unknown) {
    if (shouldLog('error')) {
      console.error(formatMessage('error', message, details));
    }
  },
};
