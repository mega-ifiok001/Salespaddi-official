import { NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { prismaClient } from '@/lib/prismaClient';
import { fulfillCheckoutSession } from '@/lib/stripe/fulfillment';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Stripe webhook for Connect events.
 *
 * Checkouts are DIRECT charges on the host's connected account, so Stripe
 * delivers them to a Connect webhook endpoint (Events from: "Connected
 * accounts") with `event.account` set. Create that endpoint in the Stripe
 * dashboard pointing at /api/webhooks/stripe and put its signing secret in
 * STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  // Signature verification needs the exact raw body.
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (error: unknown) {
    console.error('Stripe webhook signature verification failed:', error);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session;
        const result = await fulfillCheckoutSession(session, event.account);
        if (!result.ok && result.reason !== 'not_paid') {
          // Not retryable (bad metadata / wrong account), so ack but log.
          console.warn(
            `Checkout ${session.id} not fulfilled: ${result.reason}`,
          );
        }
        break;
      }

      case 'account.application.deauthorized': {
        if (event.account) {
          await prismaClient.user.updateMany({
            where: { stripeConnectId: event.account },
            data: { stripeConnectId: null, subscription: false },
          });
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    // 500 makes Stripe retry; fulfillment is idempotent so that is safe.
    console.error('Error handling Stripe webhook:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
