import { mediCalMonthlyLimit, formatCurrency } from '@/lib/lost-job-income';
import { FACTS } from '@/content/lostJob';

describe('mediCalMonthlyLimit', () => {
  it('returns the published table value for household sizes within range', () => {
    expect(mediCalMonthlyLimit(1)).toBe(1836);
    expect(mediCalMonthlyLimit(4)).toBe(3795);
    expect(mediCalMonthlyLimit(8)).toBe(6409);
  });

  it('extrapolates beyond the published table using the per-person increment', () => {
    const { byHouseholdSize, incrementPerAdditionalPerson } =
      FACTS.mediCal.incomeLimitsMonthly.value;
    expect(mediCalMonthlyLimit(9)).toBe(byHouseholdSize[8] + incrementPerAdditionalPerson);
    expect(mediCalMonthlyLimit(10)).toBe(byHouseholdSize[8] + incrementPerAdditionalPerson * 2);
  });
});

describe('formatCurrency', () => {
  it('formats a whole-dollar amount with no decimals', () => {
    expect(formatCurrency(1836)).toBe('$1,836');
  });
});
