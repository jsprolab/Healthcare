// All dates, dollar limits, phone numbers and links for the /ca/lost-job
// page live here so they're never hardcoded in a component. Every fact is
// wrapped with its official sourceUrl and the date it was last verified.
// Facts that could NOT be confirmed on an official source are intentionally
// omitted rather than guessed — see the build report for the full list.

export interface SourcedFact<T> {
  value: T;
  sourceUrl: string;
  lastChecked: string; // YYYY-MM-DD
}

export const ALAMEDA_COUNTY_SLUG = 'alameda-ca';

export const FACTS = {
  coveredCA: {
    openEnrollment: {
      value: {
        start: '2026-11-01',
        end: '2027-01-31',
        lastDayForJan1Coverage: '2026-12-31',
      },
      sourceUrl:
        'https://www.coveredca.com/press-releases/covered-california-s-open-enrollment-2027-amid-federal-changes-covered-california-continues-to',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<{ start: string; end: string; lastDayForJan1Coverage: string }>,

    sepAfterJobLoss: {
      value: { days: 60 },
      sourceUrl:
        'https://www.coveredca.com/individuals-and-families/getting-covered/special-enrollment/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<{ days: number }>,

    unemploymentCountsAsIncome: {
      value: true,
      sourceUrl: 'https://www.coveredca.com/support/financial-help/what-counts-as-income/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<boolean>,
  },

  mediCal: {
    appliesYearRound: {
      value: true,
      sourceUrl:
        'https://www.dhcs.ca.gov/services/medi-cal-resources/medi-cal-eligibility-division/apply-for-medi-cal-or-other-affordable-quality-health-coverage/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<boolean>,

    // Corrected from an assumed 90 days — DHCS confirms the Covered California
    // Special Enrollment Period after losing Medi-Cal is 60 days, the same
    // window as losing job-based coverage. A separate "90-day cure period" to
    // submit missing paperwork before Medi-Cal discontinuation is a different
    // thing and is not an enrollment window.
    sepAfterLosingMediCal: {
      value: { days: 60 },
      sourceUrl:
        'https://www.dhcs.ca.gov/services/medi-cal-resources/medi-cal-eligibility-division/medi-cal-eligibility-covered-california-faqs/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<{ days: number }>,

    // 138% FPL monthly limits, effective Jan 1, 2026. Each additional person
    // above 8 adds incrementPerPerson to the household-size-8 figure.
    incomeLimitsMonthly: {
      value: {
        byHouseholdSize: {
          1: 1836,
          2: 2490,
          3: 3143,
          4: 3795,
          5: 4450,
          6: 5102,
          7: 5755,
          8: 6409,
        } as Record<number, number>,
        incrementPerAdditionalPerson: 655,
      },
      sourceUrl:
        'https://www.dhcs.ca.gov/services/medi-cal-resources/medi-cal-eligibility-division/all-county-welfare-directors-medi-cal-eligibility-division-information-letters/2026-fpl-calculation-chart-monthly-values-enclosure-1/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<{
      byHouseholdSize: Record<number, number>;
      incrementPerAdditionalPerson: number;
    }>,

    workRequirement: {
      value: {
        ruleStartDate: '2027-01-01',
        enforcementStartsAfter: '2027-06-30',
        hoursPerMonth: 80,
        incomeAlternativeMonthly: 580,
        jobSearchingCounts: false,
        qualifyingActivities: [
          'Working (paid employment)',
          'Volunteering or community service',
          'Job training',
          'School at least half-time',
        ],
        exemptions: [
          'Already meeting CalFresh or CalWORKs work rules',
          'Caring for a child age 13 or younger',
          'Pregnant, or pregnant within the past year',
          'Caring for a person with a disability or serious illness',
          'Have a disability, or a medical or mental health condition that limits your ability to work',
          'In active treatment for substance use',
          'A member of a federally recognized American Indian or Alaska Native tribe',
          'Released from incarceration within the past 90 days',
          'Former foster youth under age 26',
          'A veteran with a 100% disability rating',
        ],
      },
      sourceUrl: 'https://www.dhcs.ca.gov/medi-cal/updates/work-rules/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<{
      ruleStartDate: string;
      enforcementStartsAfter: string;
      hoursPerMonth: number;
      incomeAlternativeMonthly: number;
      jobSearchingCounts: boolean;
      qualifyingActivities: string[];
      exemptions: string[];
    }>,
  },

  // Federal COBRA only — Cal-COBRA (California's state continuation law for
  // small employers) could not be confirmed on any of the four approved
  // sources and is intentionally left off the page.
  cobraFederal: {
    value: {
      minEmployerSize: 20,
      electionDeadlineDays: 60,
      maxDurationMonths: 18,
    },
    sourceUrl:
      'https://www.dol.gov/agencies/ebsa/workers-and-families/protecting-retirement-and-health-benefits-after-job-loss',
    lastChecked: '2026-12-26',
  } satisfies SourcedFact<{
    minEmployerSize: number;
    electionDeadlineDays: number;
    maxDurationMonths: number;
  }>,

  alameda: {
    healthPac: {
      value: {
        eligibility: [
          'Live in Alameda County',
          'Household income is 0–200% of the Federal Poverty Level',
          'Not eligible for Medi-Cal',
          'No private health insurance',
        ],
        howToApply:
          'Call an enrollment site to request an appointment. Bring one proof each of identity, Alameda County residence, and income. An assistor helps you complete the application; if approved, you receive a HealthPAC ID card.',
      },
      sourceUrl: 'https://health.alamedacountyca.gov/program/healthpac/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<{ eligibility: string[]; howToApply: string }>,

    enrollmentPhone: {
      value: '(800) 422-9495',
      sourceUrl: 'https://health.alamedacountyca.gov/enrollment-locations/',
      lastChecked: '2026-12-26',
    } satisfies SourcedFact<string>,
  },
} as const;
