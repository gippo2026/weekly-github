import { useEffect, useState } from "react";

export function getWeekKey(date: Date): string {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = start.getUTCDay();
  // Monday of the current UTC week.
  start.setUTCDate(start.getUTCDate() - (day === 0 ? 6 : day - 1));

  // Thursday of the current week decides the ISO week-year.
  const thursday = new Date(start.getTime());
  thursday.setUTCDate(thursday.getUTCDate() + 3);

  const weekYear = thursday.getUTCFullYear();
  // ISO week 1 is the week containing January 4th.
  const week1 = new Date(Date.UTC(weekYear, 0, 4));
  const week1Monday = new Date(week1.getTime());
  const w1Day = week1Monday.getUTCDay();
  week1Monday.setUTCDate(week1Monday.getUTCDate() - (w1Day === 0 ? 6 : w1Day - 1));

  const week = Math.round((thursday.getTime() - week1Monday.getTime()) / 86_400_000 / 7) + 1;

  return `${weekYear}-W${String(week).padStart(2, "0")}`;
}

/** Recomputes the ISO week every minute so an open tab rotates on time. */
export function useCurrentWeek(): string {
  const [week, setWeek] = useState(() => getWeekKey(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWeek(getWeekKey(new Date()));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return week;
}
