import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, absoluteUrl, buildWebPageSchema } from '@/lib/seo';
import { getCitiesByCounty, getCountyBySlug } from '@/services/counties';
import SiteHeader from '@/components/SiteHeader';
import Breadcrumb from '@/components/Breadcrumb';

export const revalidate = 86400;
export const dynamicParams = true;

interface Props {
  params: Promise<{ county: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { county: countySlug } = await params;
  const county = await getCountyBySlug(countySlug, 'CA');
  if (!county) return {};

  const title = `Healthcare Providers in ${county.county}, CA | ${SITE_NAME}`;
  const description = `Browse ${county.providerCount.toLocaleString()} NPI-verified healthcare providers across ${county.cityCount} cities in ${county.county}, California. Data from CMS NPPES.`;
  const url = absoluteUrl(`/ca/county/${county.slug}`);

  return {
    title,
    description,
    alternates: { canonical: `/ca/county/${county.slug}` },
    openGraph: { title, description, url },
  };
}

export default async function CountyPage({ params }: Props) {
  const { county: countySlug } = await params;
  const county = await getCountyBySlug(countySlug, 'CA');
  if (!county) notFound();

  const cities = await getCitiesByCounty(county.county, 'CA');

  const pageUrl = absoluteUrl(`/ca/county/${county.slug}`);
  const webPageJsonLd = buildWebPageSchema({
    name: `Healthcare Providers in ${county.county}, CA`,
    description: `Browse healthcare providers across cities in ${county.county}, California.`,
    url: pageUrl,
    breadcrumbs: [
      { name: SITE_NAME, url: SITE_URL },
      { name: 'California', url: absoluteUrl('/ca') },
      { name: 'Counties', url: absoluteUrl('/ca/county') },
      { name: county.county, url: pageUrl },
    ],
  });

  const cityListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Cities in ${county.county}, CA`,
    itemListElement: cities.map((city, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: `${city.name}, CA`,
      url: absoluteUrl(`/ca/${city.slug}`),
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cityListJsonLd) }}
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
                { label: 'Counties', href: '/ca/county' },
                { label: county.county },
              ]}
              light
            />
            <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">
                  California
                </p>
                <h1 className="mt-1 text-4xl font-bold text-white sm:text-5xl">{county.county}</h1>
                <p className="mt-3 text-brand-200">Healthcare provider directory</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/20">
                  <p className="text-2xl font-bold text-white">{cities.length}</p>
                  <p className="mt-0.5 text-xs font-medium text-brand-300">Cities</p>
                </div>
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/20">
                  <p className="text-2xl font-bold text-white">
                    {county.providerCount.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-brand-300">Verified Providers</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-6 py-8">
          <p className="mb-6 text-sm text-gray-500">
            {cities.length} {cities.length === 1 ? 'city' : 'cities'} in {county.county}
          </p>

          {cities.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-8 py-16 text-center shadow-sm">
              <p className="text-lg font-semibold text-gray-900">No cities found</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cities.map((city) => (
                <Link
                  key={city.slug}
                  href={`/ca/${city.slug}`}
                  className="group flex items-start justify-between rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:border-brand-200 hover:shadow-md"
                >
                  <div>
                    <div className="font-semibold text-gray-900 transition-colors group-hover:text-brand-700">
                      {city.name}
                    </div>
                    <div className="mt-0.5 text-sm text-gray-400">California</div>
                    <div className="mt-3">
                      <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                        {city.providerCount.toLocaleString()} providers
                      </span>
                    </div>
                  </div>
                  <span className="mt-0.5 text-xl text-gray-200 transition-colors group-hover:text-brand-400">
                    →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
