import { prisma } from '@/lib/prisma';

// Google's limit is 50,000 URLs per sitemap file.
export const SITEMAP_PAGE_SIZE = 50000;

// Total number of /sitemap/{id}.xml shards: id 0 is the small set of
// static/city/combo pages, every subsequent id pages through providers.
export async function getSitemapShardCount(): Promise<number> {
  const providerCount = await prisma.provider.count({ where: { state: 'CA' } });
  return Math.ceil(providerCount / SITEMAP_PAGE_SIZE) + 1;
}
