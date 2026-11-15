import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextCalendarDay } from './calendar';
import { countDays, counterText, formatDays, startCounter } from './counter';
import { DEFAULT_CONFIG } from './config';

describe('calendar day counter', () => {
  it.each([
    ['2026-11-14T20:59:59Z', 0],
    ['2026-11-14T21:00:00Z', 0],
    ['2026-11-15T20:59:59.999Z', 0],
    ['2026-11-15T21:00:00Z', 1],
    ['2026-11-16T21:00:00Z', 2],
  ])('counts Moscow dates at %s as %i', (now, days) => {
    expect(countDays(DEFAULT_CONFIG, new Date(now))).toBe(days);
  });

  it.each([
    ['2026-12-31', '2027-01-01T00:00:00Z', 1],
    ['2024-02-28', '2024-03-01T00:00:00Z', 2],
    ['2025-02-28', '2025-03-01T00:00:00Z', 1],
    ['2026-04-30', '2026-05-01T00:00:00Z', 1],
  ])('handles calendar boundary %s → %s', (startDate, now, expected) => {
    expect(countDays({ startDate, timeZone: 'UTC' }, new Date(now))).toBe(expected);
  });

  it('uses the configured timezone for the same instant', () => {
    const now = new Date('2026-11-15T21:00:00Z');
    expect(countDays({ ...DEFAULT_CONFIG, timeZone: 'UTC' }, now)).toBe(0);
    expect(countDays(DEFAULT_CONFIG, now)).toBe(1);
    expect(countDays({ ...DEFAULT_CONFIG, timeZone: 'Asia/Tokyo' }, now)).toBe(1);
  });

  it.each([
    ['2026-03-08', '2026-03-09T04:00:00Z'],
    ['2026-11-01', '2026-11-02T05:00:00Z'],
  ])('counts DST day %s as one day, not elapsed 24h', (startDate, now) => {
    expect(countDays({ startDate, timeZone: 'America/New_York' }, new Date(now))).toBe(1);
  });

  it.each([
    ['2026-11-15T20:59:59Z', 'Europe/Moscow', '2026-11-15T21:00:00Z'],
    ['2026-03-08T05:00:00Z', 'America/New_York', '2026-03-09T04:00:00Z'],
    ['2026-11-01T04:00:00Z', 'America/New_York', '2026-11-02T05:00:00Z'],
    ['2026-11-15T00:00:00Z', 'Asia/Kathmandu', '2026-11-15T18:15:00Z'],
    ['2011-12-30T09:59:59Z', 'Pacific/Apia', '2011-12-30T10:00:00Z'],
  ])('finds the next date boundary from %s in %s', (now, zone, boundary) => {
    expect(nextCalendarDay(new Date(now), zone)).toBe(new Date(boundary).getTime());
  });
});

describe('Russian text', () => {
  it.each([
    [0, 'дней'], [1, 'день'], [2, 'дня'], [4, 'дня'], [5, 'дней'],
    [11, 'дней'], [12, 'дней'], [14, 'дней'], [20, 'дней'], [21, 'день'],
    [22, 'дня'], [25, 'дней'], [101, 'день'], [111, 'дней'], [112, 'дней'],
    [114, 'дней'], [121, 'день'], [1001, 'день'],
  ])('declines %i correctly', (days, word) => {
    expect(formatDays(days)).toBe(`${days} ${word}`);
  });

  it('keeps the exact uncensored phrase', () => {
    expect(counterText(2)).toBe('2 дня Лена не получала по ебалу');
  });
});

class TestVisibility extends EventTarget {
  hidden = false;
  setHidden(hidden: boolean) {
    this.hidden = hidden;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

describe('counter updates', () => {
  const cleanups: Array<() => void> = [];
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-15T20:59:59.500Z'));
  });
  afterEach(() => {
    cleanups.splice(0).forEach((stop) => stop());
    vi.useRealTimers();
  });

  it('renders immediately and updates exactly at Moscow midnight', () => {
    const onChange = vi.fn();
    cleanups.push(startCounter(DEFAULT_CONFIG, onChange, new TestVisibility()));
    expect(onChange).toHaveBeenLastCalledWith(0);
    vi.advanceTimersByTime(499);
    expect(onChange).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('recomputes immediately after returning from a hidden tab, without accumulating timers', () => {
    const visibility = new TestVisibility();
    const onChange = vi.fn();
    cleanups.push(startCounter(DEFAULT_CONFIG, onChange, visibility));
    visibility.setHidden(true);
    expect(vi.getTimerCount()).toBe(0);
    vi.setSystemTime(new Date('2026-11-19T10:00:00Z'));
    visibility.setHidden(false);
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(vi.getTimerCount()).toBe(1);
    visibility.setHidden(false);
    expect(vi.getTimerCount()).toBe(1);
  });

  it('also works when initially opened in a hidden tab', () => {
    const visibility = new TestVisibility();
    visibility.hidden = true;
    const onChange = vi.fn();
    cleanups.push(startCounter(DEFAULT_CONFIG, onChange, visibility));
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(vi.getTimerCount()).toBe(0);
    vi.setSystemTime(new Date('2026-11-16T10:00:00Z'));
    visibility.setHidden(false);
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('corrects the count after a system clock adjustment', () => {
    const onChange = vi.fn();
    vi.setSystemTime(new Date('2026-11-16T10:00:00Z'));
    cleanups.push(startCounter(DEFAULT_CONFIG, onChange, new TestVisibility()));
    expect(onChange).toHaveBeenLastCalledWith(1);
    vi.setSystemTime(new Date('2026-11-20T10:00:00Z'));
    vi.advanceTimersByTime(60_000);
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it('removes timers and event listeners on cleanup', () => {
    const visibility = new TestVisibility();
    const onChange = vi.fn();
    const stop = startCounter(DEFAULT_CONFIG, onChange, visibility);
    stop();
    visibility.setHidden(false);
    vi.advanceTimersByTime(60_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
