/** Keeps the decorations in sync with the browser's local calendar. */
export function startNewYearSeason(
  onChange: (active: boolean) => void,
  visibility: EventTarget & { readonly hidden: boolean } = document,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let active: boolean | undefined;

  const refresh = () => {
    clearTimeout(timer);
    const now = new Date();
    const month = now.getMonth();
    const inSeason = month === 11 || month === 0;
    if (inSeason !== active) {
      active = inSeason;
      onChange(active);
    }
    if (!visibility.hidden) {
      const timestamp = now.getTime();
      const nextMidnight = now.setHours(24, 0, 0, 0);
      // Recheck after clock or time zone changes, without missing local midnight.
      timer = setTimeout(refresh, Math.min(60_000, nextMidnight - timestamp));
    }
  };

  visibility.addEventListener('visibilitychange', refresh);
  refresh();
  return () => {
    clearTimeout(timer);
    visibility.removeEventListener('visibilitychange', refresh);
  };
}
