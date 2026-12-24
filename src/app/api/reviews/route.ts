import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { checkBotId } from 'botid/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { isBot } = await checkBotId();
    if (isBot) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const body = await req.json();
    const { npi, reviewerName, rating, comment } = body;

    if (!npi || !/^\d{10}$/.test(npi)) {
      return NextResponse.json({ error: 'Invalid NPI' }, { status: 400 });
    }
    if (
      !reviewerName ||
      typeof reviewerName !== 'string' ||
      reviewerName.trim().length < 2 ||
      reviewerName.length > 80
    ) {
      return NextResponse.json({ error: 'Name required' }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }
    if (!comment || typeof comment !== 'string' || comment.trim().length < 10) {
      return NextResponse.json({ error: 'Review is too short' }, { status: 400 });
    }
    if (comment.length > 2000) {
      return NextResponse.json({ error: 'Review is too long' }, { status: 400 });
    }

    const review = await prisma.providerReview.create({
      data: {
        npi,
        reviewerName: reviewerName.trim(),
        rating,
        comment: comment.trim(),
      },
    });

    // The provider page is ISR-cached (revalidate: 3600) — without this, a
    // new review wouldn't show to anyone, including the reviewer, until the
    // cache naturally expires up to an hour later.
    revalidatePath(`/provider/${npi}`);

    return NextResponse.json({ ok: true, review });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
