import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { absoluteUrl } from '@/lib/seo';
import { getCountiesByState } from '@/services/counties';
import { SITEMAP_PAGE_SIZE as PAGE_SIZE, getSitemapShardCount } from '@/lib/sitemap-shards';
import { createConcurrencyLimiter } from '@/lib/concurrency-limit';

export const revalidate = 86400;

// Next.js builds every shard returned by generateSitemaps() concurrently.
// Without a cap, ~24 simultaneous 50k-row queries exhausted the DB
// connection pool badly enough to starve the live site's own traffic
// (confirmed: /ca started 500ing with pool-timeout errors during a build).
// This limits how many shard queries run at once, independent of how many
// Next schedules in parallel.
const limitShardQuery = createConcurrencyLimiter(2);

export async function generateSitemaps() {
  const shardCount = await getSitemapShardCount();
  return Array.from({ length: shardCount }, (_, id) => ({ id }));
}

export default async function sitemap({ id }: { id: number }): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  if (id > 0) {
    // Select only the indexed `npi` column so Postgres can satisfy the
    // offset with an index-only scan — pulling `updatedAt` too forces a
    // heap fetch on every skipped row, which made higher shards (large
    // offsets) slow enough to blow the build's 60s-per-page timeout.
    const providers = await limitShardQuery(() =>
      prisma.provider.findMany({
        where: { state: 'CA' },
        select: { npi: true },
        orderBy: { npi: 'asc' },
        skip: (id - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      })
    );

    return providers.map((p) => ({
      url: absoluteUrl(`/provider/${p.npi}`),
      lastModified: now,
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
