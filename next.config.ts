import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Confirmed incident: static generation runs across multiple worker
    // processes, so an in-process semaphore around sitemap shard queries
    // couldn't cap real concurrency — each worker had its own independent
    // counter. ~24 concurrent 50k-row queries exhausted the DB connection
    // pool badly enough to make the LIVE site 500 (build and runtime share
    // the same database). Forcing a single build worker makes static
    // generation fully serial, which is the only way to guarantee this
    // regardless of process boundaries. Slower build, but correct and safe.
    cpus: 1,
  },
};

export default nextConfig;
