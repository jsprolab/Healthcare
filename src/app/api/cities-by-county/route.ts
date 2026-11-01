import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import {
  getCitiesByCounty,
  getCountyBySlug,
  getSpecialtyCountsByCounty,
} from '@/services/counties';

// GET /api/cities-by-county?county=<slug>
// Returns cities and per-specialty provider counts within the given CA county, for the
// homepage specialty picker's county filter.
export async function GET(req: NextRequest) {
  const countySlug = req.nextUrl.searchParams.get('county');
  if (!countySlug) {
    return NextResponse.json({ error: 'Missing county param' }, { status: 400 });
  }

  const county = await getCountyBySlug(countySlug, 'CA');
  if (!county) {
    return NextResponse.json({ cities: [], specialtyCounts: {} });
  }

  const [cities, specialtyCounts] = await Promise.all([
    getCitiesByCounty(county.county, 'CA'),
    getSpecialtyCountsByCounty(county.county, 'CA'),
  ]);

  return NextResponse.json(
    {
      cities: cities
        .slice(0, 30)
        .map((c) => ({ slug: c.slug, name: c.name, providerCount: c.providerCount })),
      specialtyCounts,
    },
    { headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' } }
  );
}
