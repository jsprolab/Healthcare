import type { Metadata } from 'next';
import { getCountiesByState } from '@/services/counties';
import { absoluteUrl, buildWebPageSchema, SITE_NAME } from '@/lib/seo';
import { formatLongDate, parseIsoDate } from '@/lib/lost-job-deadlines';
import { FACTS } from '@/content/lostJob';
import { LOST_JOB_COPY as COPY } from '@/content/lostJobCopy';
import SiteHeader from '@/components/SiteHeader';
import Breadcrumb from '@/components/Breadcrumb';
import LostJobTool from '@/components/lost-job/LostJobTool';
import WorkHoursTracker from '@/components/lost-job/WorkHoursTracker';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const url = absoluteUrl('/ca/lost-job');
  return {
    title: COPY.meta.title,
    description: COPY.meta.description,
    alternates: { canonical: '/ca/lost-job' },
    openGraph: { title: COPY.meta.title, description: COPY.meta.description, url, type: 'website' },
  };
}

export default async function LostJobPage() {
  const counties = (await getCountiesByState('CA')).map((c) => ({
    county: c.county,
    slug: c.slug,
  }));

  const webPageSchema = buildWebPageSchema({
    name: COPY.meta.title,
    description: COPY.meta.description,
    url: absoluteUrl('/ca/lost-job'),
    breadcrumbs: [
      { name: 'Home', url: absoluteUrl('/') },
      { name: 'California', url: absoluteUrl('/ca') },
      { name: 'Lost Your Job?', url: absoluteUrl('/ca/lost-job') },
    ],
  });

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: COPY.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  const work = FACTS.mediCal.workRequirement.value;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="min-h-screen bg-gray-50 print:bg-white">
        <div className="print:hidden">
          <SiteHeader />
        </div>

        <div className="mx-auto max-w-3xl px-6 py-8">
          <div className="print:hidden">
            <Breadcrumb
              items={[
                { label: 'Home', href: '/' },
                { label: 'California', href: '/ca' },
                { label: 'Lost Your Job?' },
              ]}
            />
          </div>

          {/* Section A — Opening */}
          <header className="mt-6">
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">{COPY.hero.heading}</h1>
            <p className="mt-3 text-base text-gray-600">{COPY.hero.subheading}</p>
            <p className="mt-3 inline-block rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
              {COPY.hero.emergencyNote}
            </p>
          </header>

          {/* Sections B + C — Questionnaire and Results */}
          <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <LostJobTool counties={counties} />
          </section>

          {/* Section D — Work rules */}
          <section id="work-rules" className="mt-10">
            <h2 className="text-xl font-bold text-gray-900">{COPY.workRules.heading}</h2>
            <p className="mt-2 text-sm text-gray-600">{COPY.workRules.intro}</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 bg-white p-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  {COPY.workRules.whoMustFollow}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{COPY.workRules.whoIsExempt}</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-600">
                  {work.exemptions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-gray-100 bg-white p-4">
                <h3 className="text-sm font-semibold text-gray-900">{COPY.workRules.whatCounts}</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-600">
                  {work.qualifyingActivities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  {COPY.workRules.jobSearchWarning}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Rule starts {formatLongDate(parseIsoDate(work.ruleStartDate))}. Last checked{' '}
              {FACTS.mediCal.workRequirement.lastChecked}.{' '}
              <a
                href={FACTS.mediCal.workRequirement.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Source: DHCS
              </a>
            </p>
          </section>

          {/* Section E — Hour tracker */}
          <section className="mt-10">
            <WorkHoursTracker />
          </section>

          {/* Section F — Get help */}
          <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm print:hidden">
            <h2 className="text-xl font-bold text-gray-900">{COPY.help.heading}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-gray-700">{COPY.help.countyLineLabel}</dt>
                <dd>
                  <a
                    href={`tel:${FACTS.alameda.enrollmentPhone.value.replace(/\D/g, '')}`}
                    className="text-brand-700 hover:underline"
                  >
                    {FACTS.alameda.enrollmentPhone.value}
                  </a>{' '}
                  (Alameda County)
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-700">{COPY.help.counselorFinderLabel}</dt>
                <dd>
                  <a
                    href={COPY.help.counselorFinderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-700 hover:underline"
                  >
                    {COPY.help.counselorFinderUrl}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-700">{COPY.help.clinicFinderLabel}</dt>
                <dd>
                  <a
                    href={COPY.help.clinicFinderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-700 hover:underline"
                  >
                    {COPY.help.clinicFinderUrl}
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          {/* FAQ */}
          <section className="mt-10">
            <h2 className="text-xl font-bold text-gray-900">Frequently asked questions</h2>
            <div className="mt-4 space-y-4">
              {COPY.faq.map((item) => (
                <div key={item.question}>
                  <h3 className="text-sm font-semibold text-gray-900">{item.question}</h3>
                  <p className="mt-1 text-sm text-gray-600">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="mt-10 border-t border-gray-100 pt-6 text-xs text-gray-400">
            <p>{COPY.footer.disclaimer}</p>
            <p className="mt-2">
              {SITE_NAME} — data last checked {FACTS.coveredCA.openEnrollment.lastChecked}.
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}
