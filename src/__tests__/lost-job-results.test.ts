import { computeResultOptions, type LostJobAnswers } from '@/lib/lost-job-results';
import { ALAMEDA_COUNTY_SLUG } from '@/content/lostJob';

function makeAnswers(overrides: Partial<LostJobAnswers> = {}): LostJobAnswers {
  return {
    countySlug: 'san-francisco-ca',
    householdSize: 1,
    income: 'at-or-below',
    coverageEnd: { type: 'none' },
    ...overrides,
  };
}

describe('computeResultOptions', () => {
  it('shows Medi-Cal first when income is within the limit', () => {
    const options = computeResultOptions(makeAnswers({ income: 'at-or-below' }));
    expect(options[0]).toBe('medi-cal');
    expect(options).toContain('covered-ca');
  });

  it('shows Covered California first when income is above the limit', () => {
    const options = computeResultOptions(makeAnswers({ income: 'above' }));
    expect(options[0]).toBe('covered-ca');
    expect(options).toContain('medi-cal');
  });

  it('shows Medi-Cal and Covered California together when income is not sure', () => {
    const options = computeResultOptions(makeAnswers({ income: 'not-sure' }));
    expect(options).toEqual(expect.arrayContaining(['medi-cal', 'covered-ca']));
  });

  it('also shows COBRA when the person had job coverage with a known end date', () => {
    const options = computeResultOptions(
      makeAnswers({ coverageEnd: { type: 'date', isoDate: '2026-12-01' } })
    );
    expect(options).toContain('cobra');
  });

  it('also shows COBRA when job coverage already ended', () => {
    const options = computeResultOptions(makeAnswers({ coverageEnd: { type: 'already-ended' } }));
    expect(options).toContain('cobra');
  });

  it('does not show COBRA when the person never had job coverage', () => {
    const options = computeResultOptions(makeAnswers({ coverageEnd: { type: 'none' } }));
    expect(options).not.toContain('cobra');
  });

  it('also shows HealthPAC for Alameda County residents', () => {
    const options = computeResultOptions(makeAnswers({ countySlug: ALAMEDA_COUNTY_SLUG }));
    expect(options).toContain('healthpac');
  });

  it('does not show HealthPAC for residents of other counties', () => {
    const options = computeResultOptions(makeAnswers({ countySlug: 'fresno-ca' }));
    expect(options).not.toContain('healthpac');
  });

  it('combines all applicable options at once', () => {
    const options = computeResultOptions(
      makeAnswers({
        countySlug: ALAMEDA_COUNTY_SLUG,
        income: 'above',
        coverageEnd: { type: 'date', isoDate: '2026-12-01' },
      })
    );
    expect(options).toEqual(['covered-ca', 'medi-cal', 'cobra', 'healthpac']);
  });
});
