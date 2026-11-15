/** Public runtime contract. Date and time-zone validation is added in stage 2. */
export interface RuntimeConfig {
  readonly startDate: string;
  readonly timeZone: string;
}

declare global {
  interface Window {
    __LENA_CONFIG__?: RuntimeConfig;
  }
}

export function readRuntimeConfig(config: RuntimeConfig | undefined): RuntimeConfig {
  if (!config) {
    throw new Error('Не удалось загрузить конфигурацию приложения.');
  }

  return { startDate: config.startDate, timeZone: config.timeZone };
}
