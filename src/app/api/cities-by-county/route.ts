import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getCitiesByCounty, getCountyBySlug } from '@/services/counties';

// GET /api/cities-by-county?county=<slug>
// Returns cities within the given CA county, for the homepage specialty picker's county filter.
export async function GET(req: NextRequest) {
  const countySlug = req.nextUrl.searchParams.get('county');
  if (!countySlug) {
    return NextResponse.json({ error: 'Missing county param' }, { status: 400 });
  }

  const county = await getCountyBySlug(countySlug, 'CA');
  if (!county) {
    return NextResponse.json({ cities: [] });
  }

  const cities = await getCitiesByCounty(county.county, 'CA');

  return NextResponse.json(
    {
      cities: cities
        .slice(0, 30)
        .map((c) => ({ slug: c.slug, name: c.name, providerCount: c.providerCount })),
    },
    { headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' } }
  );
}
