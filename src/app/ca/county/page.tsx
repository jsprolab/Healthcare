import Link from 'next/link';
import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, absoluteUrl, buildWebPageSchema } from '@/lib/seo';
import { getCountiesByState } from '@/services/counties';
import SiteHeader from '@/components/SiteHeader';
import Breadcrumb from '@/components/Breadcrumb';

export const revalidate = 86400;

const TITLE = 'California Healthcare Providers by County';
const DESCRIPTION =
  'Browse verified healthcare providers across California counties. Find cities and specialists by county using CMS NPPES data.';
const PAGE_URL = absoluteUrl('/ca/county');

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/ca/county' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PAGE_URL },
};

export default async function CaliforniaCountiesPage() {
  const counties = await getCountiesByState('CA');
  const totalProviders = counties.reduce((sum, c) => sum + c.providerCount, 0);

  const webPageJsonLd = buildWebPageSchema({
    name: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    breadcrumbs: [
      { name: SITE_NAME, url: SITE_URL },
      { name: 'California', url: absoluteUrl('/ca') },
      { name: 'Counties', url: PAGE_URL },
    ],
  });

  const countyListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Healthcare Provider Counties in California',
    itemListElement: counties.map((county, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: county.county,
      url: absoluteUrl(`/ca/county/${county.slug}`),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(countyListJsonLd) }}
      />
      <div className="min-h-screen bg-gray-50">
        <SiteHeader />

        <div className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 pb-16 pt-10">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <div className="relative mx-auto max-w-6xl px-6">
            <Breadcrumb
              items={[
                { label: 'Home', href: '/' },
                { label: 'California', href: '/ca' },
                { label: 'Counties' },
              ]}
              light
            />
            <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">
                  California
                </p>
                <h1 className="mt-1 text-4xl font-bold text-white sm:text-5xl">Browse by County</h1>
                <p className="mt-3 text-brand-200">Healthcare provider directory</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/20">
                  <p className="text-2xl font-bold text-white">{counties.length}</p>
                  <p className="mt-0.5 text-xs font-medium text-brand-300">Counties</p>
                </div>
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/20">
                  <p className="text-2xl font-bold text-white">{totalProviders.toLocaleString()}</p>
                  <p className="mt-0.5 text-xs font-medium text-brand-300">Verified Providers</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-6 py-8">
          <p className="mb-6 text-sm text-gray-500">
            {counties.length} California counties with listed providers
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {counties.map((county) => (
              <Link
                key={county.slug}
                href={`/ca/county/${county.slug}`}
                className="group flex items-start justify-between rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:border-brand-200 hover:shadow-md"
              >
                <div>
                  <div className="font-semibold text-gray-900 transition-colors group-hover:text-brand-700">
                    {county.county}
                  </div>
                  <div className="mt-0.5 text-sm text-gray-400">
                    {county.cityCount.toLocaleString()} cities
                  </div>
                  <div className="mt-3">
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                      {county.providerCount.toLocaleString()} providers
                    </span>
                  </div>
                </div>
                <span className="mt-0.5 text-xl text-gray-200 transition-colors group-hover:text-brand-400">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
