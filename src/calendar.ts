const DAY_MS = 86_400_000;

/** UTC is only a calendar arithmetic tool here, not the configured time zone. */
export function calendarDayNumber(year: number, month: number, day: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime() / DAY_MS;
}

export function parseStartDate(value: unknown): number {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('START_DATE: ожидается существующая дата в формате YYYY-MM-DD.');
  }
  const [year, month, day] = value.split('-').map(Number);
  const ordinal = calendarDayNumber(year, month, day);
  const date = new Date(ordinal * DAY_MS);
  if (year < 1 || date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) {
    throw new Error('START_DATE: указана несуществующая календарная дата.');
  }
  return ordinal;
}

export function createCalendar(timeZone: string): (instant: Date) => number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    calendar: 'iso8601',
    numberingSystem: 'latn',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  return (instant) => {
    const parts = formatter.formatToParts(instant);
    const part = (name: string) => Number(parts.find((item) => item.type === name)?.value);
    return calendarDayNumber(part('year'), part('month'), part('day'));
  };
}

/** Finds the actual next date boundary, including 23/25-hour DST days. */
export function nextCalendarDay(now: Date, timeZone: string): number {
  const dayAt = createCalendar(timeZone);
  const current = dayAt(now);
  let low = now.getTime();
  let high = low + 2 * DAY_MS;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (dayAt(new Date(middle)) === current) low = middle;
    else high = middle;
  }
  return high;
}
