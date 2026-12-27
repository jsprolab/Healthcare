// All page text for /ca/lost-job lives here, separate from the facts config,
// so a future translation (Spanish, Chinese, Malayalam) only has to touch
// this file. Do not publish a machine translation without review by a
// fluent speaker.

export const LOST_JOB_COPY = {
  meta: {
    title: 'Lost Your Job? Find Health Coverage | HealthNavigator',
    description:
      'Free, private tool for Californians who lost job-based health coverage. Answer four questions to see which programs you may qualify for and who can help you enroll.',
  },

  hero: {
    heading: 'Lost your job? Find health coverage.',
    subheading:
      "Answer four questions. We'll show you where to apply and who can help. It's free, and we don't save your answers.",
    emergencyNote: 'If this is an emergency, call 911.',
  },

  questionnaire: {
    heading: 'Answer four questions',
    county: {
      label: 'Which county do you live in?',
      placeholder: 'Select your county',
    },
    householdSize: {
      label: 'How many people are in your household?',
      help: 'This usually means the people listed on your tax return.',
    },
    income: {
      label: "What is your household's income this month, before taxes?",
      help: 'Pick the range that fits best. It is okay to guess.',
      belowOrAt: (amount: string) => `At or below ${amount}/month`,
      above: (amount: string) => `More than ${amount}/month`,
      notSure: "I'm not sure",
    },
    coverageEnd: {
      label: 'When does, or did, your job-based health coverage end?',
      dateOption: 'On this date:',
      alreadyEnded: 'Already ended',
      noneOption: "I didn't have job coverage",
    },
    submit: 'See my options',
    edit: 'Edit my answers',
  },

  results: {
    heading: 'Your options',
    qualifyPrefix: 'You may qualify for',
    neverQualifyAbsolute: true, // enforced in code: never render "You qualify"

    mediCal: {
      name: 'Medi-Cal',
      whatItIs:
        "California's free or low-cost health coverage program for people with limited income.",
      whoItsFor:
        'People whose household income is within the Medi-Cal limit for their household size.',
      whatToBring: 'Proof of identity, California residency, income, and household size.',
      applyYearRoundNote:
        'You can apply any time of year — there is no enrollment deadline for Medi-Cal.',
      applyUrl:
        'https://www.dhcs.ca.gov/services/medi-cal-resources/medi-cal-eligibility-division/apply-for-medi-cal-or-other-affordable-quality-health-coverage/',
    },

    coveredCA: {
      name: 'Covered California',
      whatItIs: "California's health insurance marketplace, with financial help based on income.",
      whoItsFor:
        "People whose income is above the Medi-Cal limit, or who aren't sure and want to compare.",
      whatToBring:
        'Proof of income, household size, and your Social Security number if you have one.',
      applyUrl: 'https://www.coveredca.com/',
      deadlineLabel: 'Please confirm this date with Covered California.',
    },

    cobra: {
      name: 'COBRA',
      whatItIs:
        'Continuing the same job-based health plan you already had, by paying the full premium yourself.',
      whoItsFor: 'People who had job-based coverage at an employer with 20 or more employees.',
      whatToBring: 'The COBRA election notice your employer or plan sent you.',
      compareCostNote:
        'COBRA usually costs much more per month than Medi-Cal or Covered California with financial help, because you pay the full premium plus an administrative fee. Compare the full monthly cost before deciding.',
      applyUrl:
        'https://www.dol.gov/agencies/ebsa/workers-and-families/protecting-retirement-and-health-benefits-after-job-loss',
    },

    healthPac: {
      name: 'HealthPAC (Alameda County)',
      whatItIs: "Alameda County's local program for people who can't get Medi-Cal.",
      whoItsFor:
        "Alameda County residents with lower income who aren't eligible for Medi-Cal and have no private insurance.",
      whatToBring: 'Proof of identity, Alameda County residence, and income.',
      applyUrl: 'https://health.alamedacountyca.gov/program/healthpac/',
    },

    pregnancyChildrenNote:
      'Children and pregnant people may qualify for Medi-Cal at higher incomes than the limits shown here.',
    immigrationNote:
      'Rules differ by immigration status. A trained counselor or immigration attorney can explain your options.',
  },

  workRules: {
    heading: 'Medi-Cal work rules, starting 2027',
    intro:
      'Starting January 1, 2027, some Medi-Cal adults ages 19–64 need to report 80 hours a month of work, volunteering, school, or training — or show at least $580 a month in income. People who miss a report will not actually lose coverage until after this grace period ends.',
    whoMustFollow:
      'Most adults ages 19–64 in the Medi-Cal expansion group, unless they qualify for an exemption below.',
    whoIsExempt: 'You are exempt if any of these apply to you:',
    whatCounts: 'What counts toward the 80 hours:',
    jobSearchWarning: 'Important: looking for a job does not count toward the 80 hours.',
  },

  tracker: {
    heading: 'Track your hours (optional)',
    intro: 'If you want to keep your own record of your hours, you can use this tracker.',
    privacyNote:
      'This is a personal log. It is not sent to Medi-Cal, and it may not be accepted as proof.',
    dateLabel: 'Date',
    activityLabel: 'Activity type',
    hoursLabel: 'Hours',
    addButton: 'Add entry',
    totalLabel: (total: number) => `${total} of 80 hours this month`,
    deleteAll: 'Delete all my entries',
    printOrSave: 'Print or save as PDF',
    storageErrorNote:
      "We couldn't save your entry on this device. Your browser storage may be full or disabled — try printing what you have, or use a different browser.",
    activityOptions: ['Work', 'Volunteering or community service', 'Job training', 'School'],
  },

  help: {
    heading: 'Get help from a person',
    countyLineLabel: 'Alameda County enrollment help:',
    counselorFinderLabel: 'Find a certified enrollment counselor (Covered California)',
    counselorFinderUrl: 'https://www.coveredca.com/support/service-center/',
    clinicFinderLabel: 'Find a community health clinic (DHCS)',
    clinicFinderUrl: 'https://www.dhcs.ca.gov/Pages/DHCS-Find-A-Clinic.aspx',
  },

  footer: {
    disclaimer:
      'HealthNavigator is a free, independent information site. It is not a government website or an insurance agent. Please confirm details with the official program.',
  },

  flyer: {
    heading: 'Lost your job? Find health coverage.',
    body: 'Scan the code or visit the link below for a free, private tool to find which health coverage programs you may qualify for — and a real person who can help you enroll.',
    countyLineLabel: 'Alameda County enrollment help:',
  },

  faq: [
    {
      question: 'Does this site cost anything?',
      answer: 'No. This tool is free, and we do not save your answers.',
    },
    {
      question: 'Will this site enroll me in a plan?',
      answer:
        'No. We show you where to apply and who can help, but you complete your own application with the official program or a counselor.',
    },
    {
      question: 'Is my information saved anywhere?',
      answer:
        "No. Your answers to the four questions stay in your browser's memory only and are never sent to a server, saved to a database, or put in a web address.",
    },
  ],
} as const;
