'use server';

import { prismaClient } from '@/lib/prismaClient';
import { stripe } from '@/lib/stripe';
import { getAppBaseUrl } from '@/lib/stripe/util';
import { getStripeMode, toMinorUnits } from '@/lib/stripe/mode';
import { fulfillCheckoutSession } from '@/lib/stripe/fulfillment';
import { getRegisteredAttendeeId, hasAttendeeSession } from '@/lib/attendeeSession';

export type CheckoutResult = {
  success: boolean;
  message: string;
  /** Stripe-hosted checkout page to send the buyer to. */
  url?: string;
  /** The host has no real Stripe account: only the labelled demo purchase works. */
  demo?: boolean;
};

/**
 * Creates a Stripe Checkout Session as a DIRECT charge on the host's own
 * connected account (Standard account via OAuth), which is Stripe's
 * recommended charge type when sellers transact directly with their
 * customers. Money goes to the host; SalesPaddi takes no fee here.
 *
 * Product and price are read from the webinar on the server. The browser
 * only says WHICH webinar and WHO is buying.
 */
export const createCheckoutSession = async (
  webinarId: string,
  attendeeId: string,
): Promise<CheckoutResult> => {
  try {
    if (!webinarId || !attendeeId) {
      return { success: false, message: 'Missing webinar or attendee.' };
    }
    if (!(await hasAttendeeSession(webinarId, attendeeId))) {
      return { success: false, message: 'Register for this webinar before checkout.' };
    }

    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      include: { presenter: { select: { stripeConnectId: true } } },
    });
    if (!webinar) return { success: false, message: 'Webinar not found.' };
    if (!webinar.priceId) {
      return { success: false, message: 'This webinar has no product attached.' };
    }

    const mode = getStripeMode(webinar.presenter.stripeConnectId);
    if (mode !== 'live') {
      return {
        success: false,
        demo: mode === 'demo',
        message:
          mode === 'demo'
            ? 'This host is using a demo Stripe account.'
            : 'This host has not connected Stripe yet.',
      };
    }

    const [product, attendance] = await Promise.all([
      prismaClient.product.findUnique({ where: { id: webinar.priceId } }),
      prismaClient.attendance.findUnique({
        where: { attendeeId_webinarId: { attendeeId, webinarId } },
        select: { id: true },
      }),
    ]);

    if (!product || product.ownerId !== webinar.presenterId) {
      return { success: false, message: 'Product not found.' };
    }
    if (product.status !== 'ACTIVE') {
      return { success: false, message: 'This product is not available.' };
    }
    if (!attendance) {
      return { success: false, message: 'Please register for this webinar first.' };
    }

    const attendee = await prismaClient.attendee.findUnique({
      where: { id: attendeeId },
      select: { email: true },
    });
    if (!attendee) return { success: false, message: 'Attendee not found.' };

    const base = getAppBaseUrl();
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: attendee.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: product.currency.toLowerCase(),
              unit_amount: toMinorUnits(Number(product.price)),
              product_data: {
                name: product.name,
                ...(product.description
                  ? { description: product.description.slice(0, 500) }
                  : {}),
              },
            },
          },
        ],
        metadata: { attendeeId, webinarId, productId: product.id },
        payment_intent_data: {
          metadata: { attendeeId, webinarId, productId: product.id },
        },
        success_url: `${base}/live-webinar/${webinarId}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${base}/live-webinar/${webinarId}?checkout=cancelled`,
      },
      { stripeAccount: webinar.presenter.stripeConnectId as string },
    );

    if (!session.url) {
      return { success: false, message: 'Stripe did not return a checkout URL.' };
    }
    return { success: true, message: 'Redirecting to secure checkout', url: session.url };
  } catch (error: unknown) {
    console.error('Error creating checkout session:', error);
    return {
      success: false,
      message:
        error instanceof Error && error.message
          ? error.message
          : 'Could not start checkout.',
    };
  }
};

export type VerifyResult = {
  status: 'paid' | 'unpaid' | 'invalid';
};

/**
 * Called when the buyer returns from Stripe. Confirms the payment directly
 * with Stripe so the conversion shows up even before (or without) the
 * webhook. Safe to call repeatedly: fulfillment is idempotent, and the
 * session is fetched from the HOST's connected account, so a forged
 * session_id cannot succeed.
 */
export const verifyCheckoutSession = async (
  sessionId: string,
  webinarId: string,
): Promise<VerifyResult> => {
  try {
    if (!sessionId || !webinarId || !sessionId.startsWith('cs_')) {
      return { status: 'invalid' };
    }

    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: { presenter: { select: { stripeConnectId: true } } },
    });
    const accountId = webinar?.presenter.stripeConnectId;
    if (!accountId || getStripeMode(accountId) !== 'live') {
      return { status: 'invalid' };
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, undefined, {
      stripeAccount: accountId,
    });

    if (session.metadata?.webinarId !== webinarId) return { status: 'invalid' };
    if (
      !session.metadata?.attendeeId ||
      (await getRegisteredAttendeeId(webinarId)) !== session.metadata.attendeeId
    ) {
      return { status: 'invalid' };
    }
    if (session.payment_status !== 'paid') return { status: 'unpaid' };

    const result = await fulfillCheckoutSession(session, accountId);
    return { status: result.ok ? 'paid' : 'invalid' };
  } catch (error: unknown) {
    console.error('Error verifying checkout session:', error);
    return { status: 'invalid' };
  }
};
