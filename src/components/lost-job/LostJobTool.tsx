'use client';

import { useId, useState } from 'react';
import { LOST_JOB_COPY as COPY } from '@/content/lostJobCopy';
import { mediCalMonthlyLimit, formatCurrency } from '@/lib/lost-job-income';
import {
  computeResultOptions,
  type IncomeAnswer,
  type LostJobAnswers,
} from '@/lib/lost-job-results';
import ResultsPanel from './ResultsPanel';

type CoverageEndType = 'date' | 'already-ended' | 'none' | '';

export default function LostJobTool({
  counties,
}: {
  counties: { county: string; slug: string }[];
}) {
  const countyId = useId();
  const householdId = useId();
  const dateId = useId();

  const [countySlug, setCountySlug] = useState('');
  const [householdSize, setHouseholdSize] = useState(1);
  const [income, setIncome] = useState<IncomeAnswer | ''>('');
  const [coverageEndType, setCoverageEndType] = useState<CoverageEndType>('');
  const [coverageEndDate, setCoverageEndDate] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const limit = mediCalMonthlyLimit(householdSize);

  const canSubmit =
    countySlug !== '' &&
    householdSize >= 1 &&
    income !== '' &&
    coverageEndType !== '' &&
    (coverageEndType !== 'date' || coverageEndDate !== '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitted(true);
  }

  function handleEdit() {
    setSubmitted(false);
  }

  const answers: LostJobAnswers | null = submitted
    ? {
        countySlug,
        householdSize,
        income: income as IncomeAnswer,
        coverageEnd:
          coverageEndType === 'date'
            ? { type: 'date', isoDate: coverageEndDate }
            : coverageEndType === 'already-ended'
              ? { type: 'already-ended' }
              : { type: 'none' },
      }
    : null;

  if (submitted && answers) {
    const options = computeResultOptions(answers);
    return (
      <div>
        <ResultsPanel options={options} answers={answers} />
        <button
          type="button"
          onClick={handleEdit}
          className="mt-6 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          ← {COPY.questionnaire.edit}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <h2 className="text-xl font-bold text-gray-900">{COPY.questionnaire.heading}</h2>

      {/* Q1: County */}
      <div>
        <label htmlFor={countyId} className="mb-1.5 block text-sm font-semibold text-gray-700">
          {COPY.questionnaire.county.label}
        </label>
        <select
          id={countyId}
          value={countySlug}
          onChange={(e) => setCountySlug(e.target.value)}
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          <option value="">{COPY.questionnaire.county.placeholder}</option>
          {counties.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.county}
            </option>
          ))}
        </select>
      </div>

      {/* Q2: Household size */}
      <div>
        <label htmlFor={householdId} className="mb-1.5 block text-sm font-semibold text-gray-700">
          {COPY.questionnaire.householdSize.label}
        </label>
        <p className="mb-1.5 text-xs text-gray-500">{COPY.questionnaire.householdSize.help}</p>
        <input
          id={householdId}
          type="number"
          min={1}
          max={20}
          value={householdSize}
          onChange={(e) => setHouseholdSize(Math.max(1, Number(e.target.value) || 1))}
          required
          className="w-32 rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      {/* Q3: Income */}
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-gray-700">
          {COPY.questionnaire.income.label}
        </legend>
        <p className="mb-2 text-xs text-gray-500">{COPY.questionnaire.income.help}</p>
        <div className="space-y-2">
          {(
            [
              ['at-or-below', COPY.questionnaire.income.belowOrAt(formatCurrency(limit))],
              ['above', COPY.questionnaire.income.above(formatCurrency(limit))],
              ['not-sure', COPY.questionnaire.income.notSure],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-50"
            >
              <input
                type="radio"
                name="income"
                value={value}
                checked={income === value}
                onChange={() => setIncome(value)}
                required
                className="h-4 w-4 text-brand-600 focus:ring-brand-500"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Q4: Coverage end */}
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-gray-700">
          {COPY.questionnaire.coverageEnd.label}
        </legend>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-50">
            <input
              type="radio"
              name="coverageEnd"
              checked={coverageEndType === 'date'}
              onChange={() => setCoverageEndType('date')}
              className="h-4 w-4 text-brand-600 focus:ring-brand-500"
            />
            <span className="flex flex-1 flex-wrap items-center gap-2">
              <span>{COPY.questionnaire.coverageEnd.dateOption}</span>
              <input
                id={dateId}
                type="date"
                value={coverageEndDate}
                onChange={(e) => {
                  setCoverageEndDate(e.target.value);
                  setCoverageEndType('date');
                }}
                aria-label="Coverage end date"
                className="rounded-lg border border-gray-200 px-2 py-1 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-50">
            <input
              type="radio"
              name="coverageEnd"
              checked={coverageEndType === 'already-ended'}
              onChange={() => setCoverageEndType('already-ended')}
              className="h-4 w-4 text-brand-600 focus:ring-brand-500"
            />
            {COPY.questionnaire.coverageEnd.alreadyEnded}
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-50">
            <input
              type="radio"
              name="coverageEnd"
              checked={coverageEndType === 'none'}
              onChange={() => setCoverageEndType('none')}
              className="h-4 w-4 text-brand-600 focus:ring-brand-500"
            />
            {COPY.questionnaire.coverageEnd.noneOption}
          </label>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {COPY.questionnaire.submit}
      </button>
    </form>
  );
}
