import { afterEach, expect, it, vi } from 'vitest';
import { startAnimation } from './animation';

const cleanups: Array<() => void> = [];
afterEach(() => {
  cleanups.splice(0).forEach((stop) => stop());
  vi.useRealTimers();
});

it('supports automatic and manual strikes without overlapping animations', () => {
  vi.useFakeTimers();
  const render = vi.fn();
  const trigger = new EventTarget();
  cleanups.push(startAnimation({
    render,
    visibility: Object.assign(new EventTarget(), { hidden: false }),
    motion: Object.assign(new EventTarget(), { matches: false }),
    random: () => 0.5,
    trigger,
  }));
  expect(render.mock.lastCall?.[0].phase).toBe('flight');
  vi.advanceTimersByTime(800);
  expect(render.mock.lastCall?.[0].phase).toBe('impact');
  vi.advanceTimersByTime(1600);
  expect(render.mock.lastCall?.[0].phase).toBe('idle');
  vi.advanceTimersByTime(17_600);
  expect(render.mock.lastCall?.[0]).toMatchObject({ phase: 'flight', progress: 0 });
  vi.advanceTimersByTime(2400);
  trigger.dispatchEvent(new Event('click'));
  expect(render.mock.lastCall?.[0]).toMatchObject({ phase: 'flight', progress: 0 });
  vi.advanceTimersByTime(400);
  const before = render.mock.lastCall?.[0];
  trigger.dispatchEvent(new Event('click'));
  expect(render.mock.lastCall?.[0]).toEqual(before);
});

it('pauses in a hidden tab and disables all motion when reduced motion is enabled', () => {
  vi.useFakeTimers();
  const render = vi.fn();
  const visibility = Object.assign(new EventTarget(), { hidden: false });
  const motion = Object.assign(new EventTarget(), { matches: false });
  const trigger = new EventTarget();
  cleanups.push(startAnimation({ render, visibility, motion, trigger, random: () => 0 }));
  vi.advanceTimersByTime(400);
  const before = render.mock.lastCall?.[0];
  visibility.hidden = true;
  visibility.dispatchEvent(new Event('visibilitychange'));
  vi.advanceTimersByTime(600_000);
  expect(render.mock.lastCall?.[0]).toEqual(before);
  visibility.hidden = false;
  visibility.dispatchEvent(new Event('visibilitychange'));
  expect(render.mock.lastCall?.[0]).toEqual(before);
  motion.matches = true;
  motion.dispatchEvent(new Event('change'));
  trigger.dispatchEvent(new Event('click'));
  expect(render.mock.lastCall?.[0]).toEqual({ phase: 'idle', progress: 0, idleStep: 0 });
  expect(vi.getTimerCount()).toBe(0);
});
