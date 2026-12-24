import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { absoluteUrl } from '@/lib/seo';
import { getCountiesByState } from '@/services/counties';

export const revalidate = 86400;

// Google's limit is 50,000 URLs per sitemap file. Shard 0 covers the small,
// fixed set of static/city/combo pages; every subsequent id is a page of
// provider URLs, since there are over 1.1M of them.
const PAGE_SIZE = 50000;

export async function generateSitemaps() {
  const providerCount = await prisma.provider.count({ where: { state: 'CA' } });
  const providerShardCount = Math.ceil(providerCount / PAGE_SIZE);
  return Array.from({ length: providerShardCount + 1 }, (_, id) => ({ id }));
}

export default async function sitemap({ id }: { id: number }): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  if (id > 0) {
    const providers = await prisma.provider.findMany({
      where: { state: 'CA' },
      select: { npi: true, updatedAt: true },
      orderBy: { npi: 'asc' },
      skip: (id - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    });

    return providers.map((p) => ({
      url: absoluteUrl(`/provider/${p.npi}`),
      lastModified: p.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }));
  }

  const [cities, specialties, counties] = await Promise.all([
    prisma.city.findMany({
      where: { state: 'CA', providerCount: { gt: 0 } },
      select: { slug: true },
      orderBy: { providerCount: 'desc' },
    }),
    prisma.specialty.findMany({ select: { id: true, slug: true } }),
    getCountiesByState('CA'),
  ]);

  // Top city+specialty combos with at least 1 provider — capped at 5000
  const topCombos = await prisma.provider.groupBy({
    by: ['cityId', 'specialtyId'],
    where: { city: { state: 'CA' }, cityId: { not: null }, specialtyId: { not: null } },
    _count: { npi: true },
    orderBy: { _count: { npi: 'desc' } },
    take: 5000,
  });

  const allCities = await prisma.city.findMany({ select: { id: true, slug: true } });
  const cityMap = new Map(allCities.map((c) => [c.id, c.slug]));
  const specialtyMap = new Map(specialties.map((s) => [s.id, s.slug]));

  const comboPages: MetadataRoute.Sitemap = topCombos
    .filter((g) => g.cityId && g.specialtyId)
    .map((g) => {
      const citySlug = cityMap.get(g.cityId!);
      const specialtySlug = specialtyMap.get(g.specialtyId!);
      if (!citySlug || !specialtySlug) return null;
      return {
        url: absoluteUrl(`/ca/${citySlug}/${specialtySlug}`),
        lastModified: now,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null);

  return [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: absoluteUrl('/ca'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/ca/county'), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...counties.map((c) => ({
      url: absoluteUrl(`/ca/county/${c.slug}`),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...cities.map((c) => ({
      url: absoluteUrl(`/ca/${c.slug}`),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...comboPages,
  ];
}
