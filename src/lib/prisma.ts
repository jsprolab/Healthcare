import { PrismaClient } from '@prisma/client';

// Cache the client on `globalThis` in every environment, not just during
// Next.js HMR. Vercel's Fluid Compute reuses the same function instance
// across concurrent requests, so a non-cached client would open a fresh
// DB connection per invocation and exhaust the Postgres session pooler's
// connection limit (observed as PrismaClientInitializationError: "max
// clients reached in session mode").
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

globalForPrisma.prisma = prisma;
