import { createCalendar, nextCalendarDay, parseStartDate } from './calendar';
import type { RuntimeConfig } from './config';

export function countDays(config: RuntimeConfig, now: Date): number {
  return Math.max(0, createCalendar(config.timeZone)(now) - parseStartDate(config.startDate));
}

export function formatDays(days: number): string {
  const lastTwo = days % 100;
  const last = days % 10;
  const word = lastTwo >= 11 && lastTwo <= 14 ? 'дней'
    : last === 1 ? 'день' : last >= 2 && last <= 4 ? 'дня' : 'дней';
  return `${days} ${word}`;
}

export function counterText(days: number): string {
  return `${formatDays(days)} Лена не получала по ебалу`;
}

interface VisibilitySource extends EventTarget {
  readonly hidden: boolean;
}

/** Recomputes at midnight and on visibility changes; never increments stale state. */
export function startCounter(
  config: RuntimeConfig,
  onChange: (days: number) => void,
  visibility: VisibilitySource = document,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const refresh = () => {
    if (stopped) return;
    clearTimeout(timer);
    const now = new Date();
    onChange(countDays(config, now));
    if (!visibility.hidden) {
      // Recheck at least once a minute to recover from system clock adjustments.
      const delay = Math.min(60_000, nextCalendarDay(now, config.timeZone) - now.getTime());
      timer = setTimeout(refresh, Math.max(1, delay));
    }
  };

  visibility.addEventListener('visibilitychange', refresh);
  refresh();
  return () => {
    stopped = true;
    clearTimeout(timer);
    visibility.removeEventListener('visibilitychange', refresh);
  };
}
