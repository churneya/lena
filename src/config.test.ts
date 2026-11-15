import { describe, expect, it } from 'vitest';
import { configFromEnvironment, DEFAULT_CONFIG, readRuntimeConfig } from './config';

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

  it('uses defaults only for absent environment variables', () => {
    expect(configFromEnvironment({})).toEqual(DEFAULT_CONFIG);
    expect(configFromEnvironment({ TZ: 'UTC' })).toEqual({ ...DEFAULT_CONFIG, timeZone: 'UTC' });
    expect(configFromEnvironment({ START_DATE: '2024-02-29' }).startDate).toBe('2024-02-29');
  });

  it.each(['', '2026-2-01', '2026-02-29', '2024-02-30', '2026-04-31',
    '2026-13-01', '2026-00-01', '2026-01-00', '0000-01-01', '1900-02-29',
    '2026-11-15T00:00:00Z', ' 2026-11-15'])('rejects invalid date %j', (startDate) => {
    expect(() => configFromEnvironment({ START_DATE: startDate })).toThrow('START_DATE');
  });

  it.each(['0001-01-01', '0099-01-01', '2000-02-29', '2024-02-29', '9999-12-31'])(
    'accepts valid date %s', (startDate) => {
      expect(configFromEnvironment({ START_DATE: startDate }).startDate).toBe(startDate);
    },
  );

  it.each(['', 'Mars/Olympus', '+03:00', '-05:00', ' Europe/Moscow'])(
    'rejects invalid timezone %j', (timeZone) => {
      expect(() => configFromEnvironment({ TZ: timeZone })).toThrow('TZ');
    },
  );

  it.each(['UTC', 'Europe/Moscow', 'America/New_York', 'Asia/Kathmandu'])(
    'accepts IANA timezone %s', (TZ) => {
      expect(configFromEnvironment({ TZ }).timeZone).toBe(TZ);
    },
  );

  it.each([null, false, 3, 'config', {}, { startDate: 20261115 },
    { startDate: '2026-11-15', timeZone: null }])('rejects malformed runtime data %j', (value) => {
    expect(() => readRuntimeConfig(value)).toThrow();
  });
});
