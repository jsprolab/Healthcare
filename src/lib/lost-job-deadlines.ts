// Pure date-math helpers for /ca/lost-job, kept isolated from components so
// they're easy to unit test (month-end rollovers, leap years, past dates).

/**
 * Adds days to a date using UTC fields, to match parseIsoDate's UTC
 * construction — mixing local-time setDate() with a UTC-built Date would
 * shift the result by a day in timezones behind UTC. JS Date normalizes
 * overflow across month/year boundaries (including leap years) either way.
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

/** The estimated last day to enroll: coverage end date plus the SEP window length. */
export function estimatedLastEnrollDate(coverageEndDate: Date, sepDays: number): Date {
  return addDays(coverageEndDate, sepDays);
}

export function isPastDate(date: Date, now: Date = new Date()): boolean {
  return now.getTime() > date.getTime();
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Parses a YYYY-MM-DD string as a UTC date, avoiding local-timezone off-by-one errors. */
export function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}
