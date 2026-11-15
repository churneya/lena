import { afterEach, expect, it, vi } from 'vitest';
import { countDays, counterText, startCounter } from './counter';
import { DEFAULT_CONFIG } from './config';

it('counts calendar days in the configured timezone and clamps future dates to zero', () => {
  expect(countDays(DEFAULT_CONFIG, new Date('2026-11-14T12:00:00Z'))).toBe(0);
  expect(countDays(DEFAULT_CONFIG, new Date('2026-11-15T20:59:59Z'))).toBe(0);
  expect(countDays(DEFAULT_CONFIG, new Date('2026-11-15T21:00:00Z'))).toBe(1);
});

it('uses Russian day endings in the full phrase', () => {
  expect(counterText(1)).toBe('1 день Лена не получала по ебалу');
  expect(counterText(2)).toBe('2 дня Лена не получала по ебалу');
  expect(counterText(11)).toBe('11 дней Лена не получала по ебалу');
});

const cleanups: Array<() => void> = [];
afterEach(() => {
  cleanups.splice(0).forEach((stop) => stop());
  vi.useRealTimers();
});

it('updates at Moscow midnight', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-15T20:59:59.500Z'));
  const visibility = Object.assign(new EventTarget(), { hidden: false });
  const onChange = vi.fn();
  cleanups.push(startCounter(DEFAULT_CONFIG, onChange, visibility));
  expect(onChange).toHaveBeenLastCalledWith(0);
  vi.advanceTimersByTime(500);
  expect(onChange).toHaveBeenLastCalledWith(1);
});

it('recalculates immediately when returning to a hidden tab', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-15T12:00:00Z'));
  const visibility = Object.assign(new EventTarget(), { hidden: true });
  const onChange = vi.fn();
  cleanups.push(startCounter(DEFAULT_CONFIG, onChange, visibility));
  expect(vi.getTimerCount()).toBe(0);
  vi.setSystemTime(new Date('2026-11-19T12:00:00Z'));
  visibility.hidden = false;
  visibility.dispatchEvent(new Event('visibilitychange'));
  expect(onChange).toHaveBeenLastCalledWith(4);
  expect(vi.getTimerCount()).toBe(1);
});
