'use client';

import { track } from '@vercel/analytics';
import { FACTS } from '@/content/lostJob';
import { LOST_JOB_COPY as COPY } from '@/content/lostJobCopy';
import { estimatedLastEnrollDate, formatLongDate, parseIsoDate } from '@/lib/lost-job-deadlines';
import { mediCalMonthlyLimit, formatCurrency } from '@/lib/lost-job-income';
import type { LostJobAnswers, ResultOptionKey } from '@/lib/lost-job-results';

function OptionCard({
  title,
  whatItIs,
  whoItsFor,
  whatToBring,
  phone,
  applyUrl,
  note,
}: {
  title: string;
  whatItIs: string;
  whoItsFor: string;
  whatToBring: string;
  phone?: string;
  applyUrl: string;
  note?: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <dl className="mt-3 space-y-2 text-sm text-gray-600">
        <div>
          <dt className="font-semibold text-gray-700">What it is</dt>
          <dd>{whatItIs}</dd>
        </div>
        <div>
          <dt className="font-semibold text-gray-700">Who it&apos;s for</dt>
          <dd>{whoItsFor}</dd>
        </div>
        <div>
          <dt className="font-semibold text-gray-700">What to bring</dt>
          <dd>{whatToBring}</dd>
        </div>
      </dl>
      {note && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-200">
          {note}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('Lost Job Help Link Clicked', { option: title, type: 'apply' })}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Go to official site
        </a>
        {phone && (
          <a
            href={`tel:${phone.replace(/\D/g, '')}`}
            onClick={() => track('Lost Job Help Link Clicked', { option: title, type: 'phone' })}
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            Call {phone}
          </a>
        )}
      </div>
    </div>
  );
}

export default function ResultsPanel({
  options,
  answers,
}: {
  options: ResultOptionKey[];
  answers: LostJobAnswers;
}) {
  const limit = mediCalMonthlyLimit(answers.householdSize);

  let coveredCaDeadlineNote: string | null = null;
  if (answers.coverageEnd.type === 'date') {
    const endDate = parseIsoDate(answers.coverageEnd.isoDate);
    const deadline = estimatedLastEnrollDate(endDate, FACTS.coveredCA.sepAfterJobLoss.value.days);
    coveredCaDeadlineNote = `Estimated last day to enroll: ${formatLongDate(deadline)}. ${COPY.results.coveredCA.deadlineLabel}`;
  }

  return (
    <div aria-live="polite" className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{COPY.results.heading}</h2>
        <p className="mt-1 text-sm font-medium text-gray-500">{COPY.results.qualifyPrefix}:</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((key) => {
          if (key === 'medi-cal') {
            return (
              <OptionCard
                key={key}
                title={COPY.results.mediCal.name}
                whatItIs={COPY.results.mediCal.whatItIs}
                whoItsFor={`${COPY.results.mediCal.whoItsFor} For your household size, that's at or below ${formatCurrency(limit)}/month.`}
                whatToBring={COPY.results.mediCal.whatToBring}
                note={COPY.results.mediCal.applyYearRoundNote}
                applyUrl={COPY.results.mediCal.applyUrl}
              />
            );
          }
          if (key === 'covered-ca') {
            return (
              <OptionCard
                key={key}
                title={COPY.results.coveredCA.name}
                whatItIs={COPY.results.coveredCA.whatItIs}
                whoItsFor={COPY.results.coveredCA.whoItsFor}
                whatToBring={COPY.results.coveredCA.whatToBring}
                note={
                  coveredCaDeadlineNote ??
                  `Open enrollment runs through ${formatLongDate(parseIsoDate(FACTS.coveredCA.openEnrollment.value.end))}. To start coverage January 1, apply by ${formatLongDate(parseIsoDate(FACTS.coveredCA.openEnrollment.value.lastDayForJan1Coverage))}.`
                }
                applyUrl={COPY.results.coveredCA.applyUrl}
              />
            );
          }
          if (key === 'cobra') {
            return (
              <OptionCard
                key={key}
                title={COPY.results.cobra.name}
                whatItIs={COPY.results.cobra.whatItIs}
                whoItsFor={COPY.results.cobra.whoItsFor}
                whatToBring={COPY.results.cobra.whatToBring}
                note={COPY.results.cobra.compareCostNote}
                applyUrl={COPY.results.cobra.applyUrl}
              />
            );
          }
          // healthpac
          return (
            <OptionCard
              key={key}
              title={COPY.results.healthPac.name}
              whatItIs={COPY.results.healthPac.whatItIs}
              whoItsFor={COPY.results.healthPac.whoItsFor}
              whatToBring={COPY.results.healthPac.whatToBring}
              phone={FACTS.alameda.enrollmentPhone.value}
              applyUrl={COPY.results.healthPac.applyUrl}
            />
          );
        })}
      </div>

      <div className="space-y-2 rounded-xl bg-gray-50 p-4 text-xs text-gray-500">
        <p>{COPY.results.pregnancyChildrenNote}</p>
        <p>{COPY.results.immigrationNote}</p>
      </div>
    </div>
  );
}
