import { FACTS } from '@/content/lostJob';

/** Medi-Cal monthly income limit for a given household size, extrapolating past the published table. */
export function mediCalMonthlyLimit(householdSize: number): number {
  const { byHouseholdSize, incrementPerAdditionalPerson } = FACTS.mediCal.incomeLimitsMonthly.value;
  const maxTableSize = Math.max(...Object.keys(byHouseholdSize).map(Number));
  if (householdSize <= maxTableSize) {
    return byHouseholdSize[householdSize];
  }
  const extra = householdSize - maxTableSize;
  return byHouseholdSize[maxTableSize] + extra * incrementPerAdditionalPerson;
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
}
