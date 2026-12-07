const TZ = "Asia/Jerusalem";

/** Midnight in Israel, `offsetDays` from the day of `now` (0 = today, -1 = yesterday), as a UTC Date. */
export function israelDayStart(offsetDays = 0, now = new Date()): Date {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now); // YYYY-MM-DD
  const utcMidnight = new Date(`${ymd}T00:00:00Z`);
  // Israel's UTC offset on that day (2 or 3 hours) = the Israeli hour at UTC midnight.
  const offsetH = Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(utcMidnight));
  return new Date(utcMidnight.getTime() - offsetH * 3_600_000 + offsetDays * 86_400_000);
}

/** Whole days since `iso` (for "stuck for N days"). */
export function daysSince(iso: string, now = new Date()): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
}

export const timeFmt = new Intl.DateTimeFormat("he-IL", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
export const dayFmt = new Intl.DateTimeFormat("he-IL", { timeZone: TZ, weekday: "long", day: "numeric", month: "numeric" });
