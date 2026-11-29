import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

// Runs on a schedule (see vercel.json) to touch the database so the
// Supabase free-tier project doesn't auto-pause from inactivity.
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ success: true, pingedAt: new Date().toISOString() });
  } catch (error) {
    console.error('[GET /api/cron/keep-alive]', error);
    return NextResponse.json({ success: false, error: 'Database ping failed' }, { status: 500 });
  }
}
