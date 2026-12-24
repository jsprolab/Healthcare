import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { getSitemapShardCount } from '@/lib/sitemap-shards';

export const revalidate = 86400;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const shardCount = await getSitemapShardCount();

  // generateSitemaps() serves each shard at /sitemap/{id}.xml rather than a
  // single /sitemap.xml — the sitemaps.org spec supports listing multiple
  // Sitemap: entries in robots.txt, which search engines fully support.
  const sitemaps = Array.from({ length: shardCount }, (_, id) => `${SITE_URL}/sitemap/${id}.xml`);

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
    ],
    sitemap: sitemaps,
    host: SITE_URL,
  };
}
