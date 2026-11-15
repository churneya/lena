import { expect, it } from 'vitest';
import { configFromEnvironment, DEFAULT_CONFIG } from './config';

it('uses defaults for absent ENV and accepts explicit settings', () => {
  expect(configFromEnvironment({})).toEqual(DEFAULT_CONFIG);
  expect(configFromEnvironment({ START_DATE: '2024-02-29', TZ: 'UTC' })).toEqual({
    startDate: '2024-02-29', timeZone: 'UTC',
  });
});

it('rejects invalid dates and time zones', () => {
  expect(() => configFromEnvironment({ START_DATE: '2026-02-29' })).toThrow('START_DATE');
  expect(() => configFromEnvironment({ TZ: 'invalid' })).toThrow('TZ');
});
