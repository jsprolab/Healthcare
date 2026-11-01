import { prisma } from '@/lib/prisma';

export interface CountySummary {
  county: string;
  slug: string;
  cityCount: number;
  providerCount: number;
}

export function countySlug(county: string, state: string): string {
  return `${county
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${state.toLowerCase()}`;
}

export async function getCountiesByState(state: string): Promise<CountySummary[]> {
  const rows = await prisma.city.groupBy({
    by: ['county'],
    where: { state: state.toUpperCase(), county: { not: null }, providerCount: { gt: 0 } },
    _count: { _all: true },
    _sum: { providerCount: true },
  });

  return rows
    .filter((r): r is typeof r & { county: string } => r.county !== null)
    .map((r) => ({
      county: r.county,
      slug: countySlug(r.county, state),
      cityCount: r._count._all,
      providerCount: r._sum.providerCount ?? 0,
    }))
    .sort((a, b) => b.providerCount - a.providerCount);
}

export async function getCountyBySlug(slug: string, state: string): Promise<CountySummary | null> {
  const counties = await getCountiesByState(state);
  return counties.find((c) => c.slug === slug) ?? null;
}

export async function getCitiesByCounty(county: string, state: string) {
  return prisma.city.findMany({
    where: { county, state: state.toUpperCase(), providerCount: { gt: 0 } },
    orderBy: { providerCount: 'desc' },
  });
}

// Per-specialty provider counts scoped to a single county, keyed by specialty slug.
export async function getSpecialtyCountsByCounty(
  county: string,
  state: string
): Promise<Record<string, number>> {
  const cities = await prisma.city.findMany({
    where: { county, state: state.toUpperCase() },
    select: { id: true },
  });
  const cityIds = cities.map((c) => c.id);
  if (cityIds.length === 0) return {};

  const counts = await prisma.provider.groupBy({
    by: ['specialtyId'],
    where: { cityId: { in: cityIds }, specialtyId: { not: null } },
    _count: { _all: true },
  });

  const specialtyIds = counts.map((c) => c.specialtyId).filter((id): id is string => id !== null);
  const specialties = await prisma.specialty.findMany({
    where: { id: { in: specialtyIds } },
    select: { id: true, slug: true },
  });
  const idToSlug = new Map(specialties.map((s) => [s.id, s.slug]));

  const result: Record<string, number> = {};
  for (const c of counts) {
    if (c.specialtyId) {
      const slug = idToSlug.get(c.specialtyId);
      if (slug) result[slug] = c._count._all;
    }
  }
  return result;
}
