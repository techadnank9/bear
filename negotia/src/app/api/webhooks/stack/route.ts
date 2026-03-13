import { Webhook } from 'svix';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const payload = await request.text();
  const secret = process.env.WEBHOOK_SECRET;

  if (!secret) {
    console.error('WEBHOOK_SECRET not configured');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 },
    );
  }

  const wh = new Webhook(secret);

  let event: { type: string; data: Record<string, unknown> };
  try {
    event = wh.verify(payload, {
      'svix-id': request.headers.get('svix-id') ?? '',
      'svix-timestamp': request.headers.get('svix-timestamp') ?? '',
      'svix-signature': request.headers.get('svix-signature') ?? '',
    }) as { type: string; data: Record<string, unknown> };
  } catch {
    return NextResponse.json(
      { error: 'Invalid webhook signature' },
      { status: 401 },
    );
  }

  // In production: use Prisma/Drizzle to sync users to PostgreSQL
  switch (event.type) {
    case 'user.created':
      console.log(
        '[Webhook] User created:',
        event.data.id,
        event.data.primary_email,
      );
      // await db.user.create({
      //   data: {
      //     id: event.data.id as string,
      //     email: event.data.primary_email as string,
      //     name: event.data.display_name as string,
      //   },
      // });
      break;

    case 'user.updated':
      console.log('[Webhook] User updated:', event.data.id);
      // await db.user.update({
      //   where: { id: event.data.id as string },
      //   data: {
      //     email: event.data.primary_email as string,
      //     name: event.data.display_name as string,
      //   },
      // });
      break;

    case 'user.deleted':
      console.log('[Webhook] User deleted:', event.data.id);
      // await db.user.delete({ where: { id: event.data.id as string } });
      break;

    default:
      console.log('[Webhook] Unhandled event:', event.type);
  }

  return new Response('OK', { status: 200 });
}
