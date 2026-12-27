import {
  addDays,
  estimatedLastEnrollDate,
  isPastDate,
  parseIsoDate,
  formatLongDate,
} from '@/lib/lost-job-deadlines';

describe('parseIsoDate', () => {
  it('parses a YYYY-MM-DD string as the exact UTC date, with no timezone off-by-one', () => {
    const date = parseIsoDate('2026-03-15');
    expect(date.getUTCFullYear()).toBe(2026);
    expect(date.getUTCMonth()).toBe(2); // 0-indexed
    expect(date.getUTCDate()).toBe(15);
  });
});

describe('addDays', () => {
  it('rolls over a month boundary correctly', () => {
    const result = addDays(parseIsoDate('2026-01-25'), 10);
    expect(formatLongDate(result)).toBe('February 4, 2026');
  });

  it('rolls over a year boundary correctly', () => {
    const result = addDays(parseIsoDate('2026-12-20'), 15);
    expect(formatLongDate(result)).toBe('January 4, 2027');
  });

  it('handles a leap-year February correctly (2028 is a leap year)', () => {
    const result = addDays(parseIsoDate('2028-02-20'), 10);
    expect(formatLongDate(result)).toBe('March 1, 2028');
  });

  it('does not roll into March in a non-leap year when crossing Feb 28', () => {
    // 2026 is not a leap year — Feb has 28 days.
    const result = addDays(parseIsoDate('2026-02-26'), 2);
    expect(formatLongDate(result)).toBe('February 28, 2026');
  });
});

describe('estimatedLastEnrollDate', () => {
  it('adds the SEP window length to the coverage end date', () => {
    const coverageEnd = parseIsoDate('2026-11-01');
    const deadline = estimatedLastEnrollDate(coverageEnd, 60);
    expect(formatLongDate(deadline)).toBe('December 31, 2026');
  });
});

describe('isPastDate', () => {
  it('returns true for a date already in the past', () => {
    const past = parseIsoDate('2020-01-01');
    expect(isPastDate(past, new Date('2026-12-26'))).toBe(true);
  });

  it('returns false for a date in the future', () => {
    const future = parseIsoDate('2030-01-01');
    expect(isPastDate(future, new Date('2026-12-26'))).toBe(false);
  });
});
