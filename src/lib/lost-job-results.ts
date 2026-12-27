import { ALAMEDA_COUNTY_SLUG } from '@/content/lostJob';

export type IncomeAnswer = 'at-or-below' | 'above' | 'not-sure';
export type CoverageEndAnswer =
  | { type: 'date'; isoDate: string }
  | { type: 'already-ended' }
  | { type: 'none' };

export interface LostJobAnswers {
  countySlug: string;
  householdSize: number;
  income: IncomeAnswer;
  coverageEnd: CoverageEndAnswer;
}

export type ResultOptionKey = 'medi-cal' | 'covered-ca' | 'cobra' | 'healthpac';

/**
 * Pure matching logic for the results table in the spec:
 * - income at/below the Medi-Cal limit -> Medi-Cal first
 * - income above the limit -> Covered CA first
 * - income not sure -> both, together
 * - had job coverage -> also COBRA
 * - Alameda County -> also HealthPAC
 * Local help and community clinics are shown unconditionally by the page
 * itself, not by this function.
 */
export function computeResultOptions(answers: LostJobAnswers): ResultOptionKey[] {
  const options: ResultOptionKey[] =
    answers.income === 'above' ? ['covered-ca', 'medi-cal'] : ['medi-cal', 'covered-ca'];

  if (answers.coverageEnd.type !== 'none') {
    options.push('cobra');
  }

  if (answers.countySlug === ALAMEDA_COUNTY_SLUG) {
    options.push('healthpac');
  }

  return options;
}
