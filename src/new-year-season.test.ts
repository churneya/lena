import { afterEach, expect, it, vi } from 'vitest';
import { startNewYearSeason } from './new-year-season';

const cleanups: Array<() => void> = [];
afterEach(() => {
  cleanups.splice(0).forEach((stop) => stop());
  vi.useRealTimers();
});

it.each([
  ['December', new Date(2026, 10, 30, 23, 59, 59, 999), [false, true]],
  ['January', new Date(2026, 11, 31, 23, 59, 59, 999), [true]],
  ['February', new Date(2027, 0, 31, 23, 59, 59, 999), [true, false]],
] as const)('uses the local calendar at the start of %s', (_month, beforeMidnight, states) => {
  vi.useFakeTimers();
  vi.setSystemTime(beforeMidnight);
  const onChange = vi.fn();
  const visibility = Object.assign(new EventTarget(), { hidden: false });
  cleanups.push(startNewYearSeason(onChange, visibility));
  expect(onChange.mock.calls).toEqual([[states[0]]]);
  vi.advanceTimersByTime(1);
  expect(onChange.mock.calls).toEqual(states.map((state) => [state]));
});

it('picks up the new season immediately on returning to the tab', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 10, 30, 12));
  const onChange = vi.fn();
  const visibility = Object.assign(new EventTarget(), { hidden: false });
  cleanups.push(startNewYearSeason(onChange, visibility));
  visibility.hidden = true;
  visibility.dispatchEvent(new Event('visibilitychange'));
  vi.advanceTimersByTime(24 * 60 * 60 * 1000);
  expect(onChange.mock.calls).toEqual([[false]]);
  visibility.hidden = false;
  visibility.dispatchEvent(new Event('visibilitychange'));
  expect(onChange.mock.calls).toEqual([[false], [true]]);
});
