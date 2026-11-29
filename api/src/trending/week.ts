const WEEK_KEY_PATTERN = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/;

/** Start of the UTC week (Monday 00:00) that contains `date`. */
export function weekStartUtc(date: Date = new Date()): Date {
  const start = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = start.getUTCDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  return start;
}

/**
 * ISO-8601 week key, e.g. `2026-W48`. Changes at Monday 00:00 UTC.
 *
 * The ISO week-year can differ from the calendar year near January 1, and some
 * years have 53 weeks (e.g. `2026-W53`); the Thursday of the week decides it.
 */
export function getWeekKey(date: Date = new Date()): string {
  const thursday = weekStartUtc(date);
  thursday.setUTCDate(thursday.getUTCDate() + 3); // Monday + 3 = Thursday

  const weekYear = thursday.getUTCFullYear();
  // ISO week 1 is the week containing January 4th.
  const week1Monday = weekStartUtc(new Date(Date.UTC(weekYear, 0, 4)));
  const week =
    Math.round((thursday.getTime() - week1Monday.getTime()) / 86_400_000 / 7) +
    1;

  return `${weekYear}-W${String(week).padStart(2, '0')}`;
}

/** Whether `week` is a syntactically valid ISO-8601 week key (`YYYY-Www`). */
export function isValidWeekKey(week: string): boolean {
  return WEEK_KEY_PATTERN.test(week);
}

/** Monday 00:00 UTC of the given ISO week key (`YYYY-Www`). */
export function weekStartFromKey(week: string): Date {
  const match = WEEK_KEY_PATTERN.exec(week);
  if (!match) {
    throw new Error(`Invalid week key: ${week}`);
  }

  const weekYear = Number(match[1]);
  const weekNumber = Number(match[2]);
  // ISO week 1 Monday, then advance whole weeks.
  const start = weekStartUtc(new Date(Date.UTC(weekYear, 0, 4)));
  start.setUTCDate(start.getUTCDate() + (weekNumber - 1) * 7);
  return start;
}
