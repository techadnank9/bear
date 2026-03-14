import { stackServerApp } from '@/stack/server';
import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';

export async function POST(request: Request) {
  // 1. Authenticate
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Consume 1 negotiation credit when available.
  // For local/demo setups, allow the flow to continue if the Stack item
  // has not been provisioned yet.
  try {
    const item = await user.getItem('negotiation_credits');
    const success = await item.tryDecreaseQuantity(1);
    if (!success) {
      return NextResponse.json(
        { error: 'Insufficient credits. Purchase more to continue.' },
        { status: 402 },
      );
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown credit error';

    if (
      process.env.NODE_ENV !== 'development' &&
      !message.includes('Item with ID "negotiation_credits" not found')
    ) {
      return NextResponse.json(
        { error: 'Unable to verify negotiation credits right now.' },
        { status: 500 },
      );
    }
  }

  // 3. Parse request
  const { hotelId, hotelName, checkIn, checkOut, guests, websitePrice } =
    await request.json();

  // 4. Create a negotiation record
  //    In production: insert into PostgreSQL via Prisma/Drizzle
  const negotiationId = `neg_${randomUUID().slice(0, 8)}`;

  // 5. Kick off the negotiation pipeline asynchronously:
  //    a. Discover hotel contact info (scrape website, Google Maps)
  //    b. Send negotiation email via Resend/SendGrid
  //    c. Initiate voice call via Vapi/Retell AI
  //    d. Update negotiation status as each step completes
  //
  //    For the MVP/demo, statuses are simulated client-side.

  return NextResponse.json({ negotiationId });
}
