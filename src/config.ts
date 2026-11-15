import { parseStartDate } from './calendar';

/** Public runtime contract, generated from container ENV before Nginx starts. */
export interface RuntimeConfig {
  readonly startDate: string;
  readonly timeZone: string;
}

declare global {
  interface Window {
    __LENA_CONFIG__?: unknown;
  }
}

export const DEFAULT_CONFIG: RuntimeConfig = Object.freeze({
  startDate: '2026-11-15',
  timeZone: 'Europe/Moscow',
});

export function readRuntimeConfig(config: unknown): RuntimeConfig {
  if (!config || typeof config !== 'object') {
    throw new Error('Не удалось загрузить конфигурацию приложения.');
  }

  const { startDate, timeZone } = config as Record<string, unknown>;
  parseStartDate(startDate);
  if (typeof timeZone !== 'string' || !timeZone || /^[+-]/.test(timeZone)) {
    throw new Error('TZ: ожидается идентификатор часового пояса IANA.');
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(0);
  } catch {
    throw new Error('TZ: неизвестный часовой пояс IANA.');
  }
  return { startDate: startDate as string, timeZone };
}

/** Only missing ENV values get defaults; empty strings are invalid. */
export function configFromEnvironment(env: { START_DATE?: string; TZ?: string }): RuntimeConfig {
  return readRuntimeConfig({
    startDate: env.START_DATE ?? DEFAULT_CONFIG.startDate,
    timeZone: env.TZ ?? DEFAULT_CONFIG.timeZone,
  });
}
