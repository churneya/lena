import { describe, expect, it } from 'vitest';
import { readRuntimeConfig } from './config';

describe('runtime config contract', () => {
  it('reads values supplied at runtime without build-time substitution', () => {
    const config = { startDate: '2026-11-15', timeZone: 'Europe/Moscow' };
    expect(readRuntimeConfig(config)).toEqual(config);
    expect(readRuntimeConfig({ startDate: '2025-01-01', timeZone: 'UTC' })).toEqual({
      startDate: '2025-01-01',
      timeZone: 'UTC',
    });
  });

  it('does not expose the original object for mutation', () => {
    const config = { startDate: '2026-11-15', timeZone: 'Europe/Moscow' };
    expect(readRuntimeConfig(config)).not.toBe(config);
  });

  it('reports a missing config script instead of silently using build-time values', () => {
    expect(() => readRuntimeConfig(undefined)).toThrow('Не удалось загрузить конфигурацию');
  });
});
