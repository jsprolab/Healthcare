import type { Metadata } from 'next';
import QRCode from 'qrcode';
import { absoluteUrl } from '@/lib/seo';
import { formatLongDate, parseIsoDate } from '@/lib/lost-job-deadlines';
import { FACTS } from '@/content/lostJob';
import { LOST_JOB_COPY as COPY } from '@/content/lostJobCopy';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Printable Flyer | Lost Your Job? | HealthNavigator',
  robots: { index: false, follow: false },
};

export default async function LostJobFlyerPage() {
  const pageUrl = absoluteUrl('/ca/lost-job');
  // Generated entirely locally — no data is sent to an outside QR service.
  const qrSvg = await QRCode.toString(pageUrl, { type: 'svg', margin: 1, width: 220 });

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6 print:min-h-0 print:bg-white print:p-0">
      <div
        className="flex w-full max-w-[8.5in] flex-col items-center rounded-2xl bg-white p-10 text-center shadow-sm print:h-[11in] print:w-[8.5in] print:justify-center print:rounded-none print:shadow-none"
        style={{ aspectRatio: '8.5 / 11' }}
      >
        <h1 className="text-4xl font-bold leading-tight text-gray-900">{COPY.flyer.heading}</h1>
        <p className="mt-6 max-w-md text-lg text-gray-600">{COPY.flyer.body}</p>

        <div
          className="mt-8 rounded-xl border border-gray-200 p-4"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
        <p className="mt-3 text-sm font-medium text-brand-700">{pageUrl}</p>

        <div className="mt-8 w-full max-w-md space-y-2 rounded-xl bg-gray-50 p-5 text-left text-sm text-gray-700">
          <p>
            <strong>Open enrollment:</strong>{' '}
            {formatLongDate(parseIsoDate(FACTS.coveredCA.openEnrollment.value.start))} –{' '}
            {formatLongDate(parseIsoDate(FACTS.coveredCA.openEnrollment.value.end))}
          </p>
          <p>
            <strong>Enroll by</strong>{' '}
            {formatLongDate(
              parseIsoDate(FACTS.coveredCA.openEnrollment.value.lastDayForJan1Coverage)
            )}{' '}
            for coverage starting January 1.
          </p>
          <p>
            <strong>{COPY.flyer.countyLineLabel}</strong> {FACTS.alameda.enrollmentPhone.value}
          </p>
        </div>

        <p className="mt-6 text-xs text-gray-400">
          HealthNavigator is a free, independent information site. It is not a government website or
          an insurance agent.
        </p>
      </div>
    </div>
  );
}
