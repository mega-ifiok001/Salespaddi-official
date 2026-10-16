'use server';

import { cookies } from 'next/headers';
import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { prismaClient } from '@/lib/prismaClient';
import { stripe } from '@/lib/stripe';
import { onAuthenticateUser } from '@/actions/auth';
import { addStripeId } from '@/lib/stripe/demoAccount';
import {
  STRIPE_OAUTH_STATE_COOKIE,
  getStripeOAuthLink,
} from '@/lib/stripe/util';
import { getStripeMode } from '@/lib/stripe/mode';

type ActionResult = {
  success: boolean;
  status: number;
  message: string;
  url?: string;
};

/**
 * Starts the real Stripe Connect (Standard) OAuth flow. Issues a one-time
 * nonce bound to the signed-in user in an httpOnly cookie; the callback
 * route only accepts the redirect if the nonce and user still match.
 */
export const getStripeConnectUrl = async (): Promise<ActionResult> => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return { success: false, status: 401, message: 'Not authenticated' };
    }

    if (
      !process.env.NEXT_PUBLIC_STRIPE_CLIENT_ID ||
      !process.env.STRIPE_SECRET_KEY
    ) {
      return {
        success: false,
        status: 503,
        message: 'Stripe Connect is not configured on this server.',
      };
    }

    const nonce = randomUUID();
    const jar = await cookies();
    jar.set(STRIPE_OAUTH_STATE_COOKIE, `${auth.user.id}:${nonce}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 10,
    });

    return {
      success: true,
      status: 200,
      message: 'Redirecting to Stripe',
      url: getStripeOAuthLink('api/stripe-connect', nonce),
    };
  } catch (error: unknown) {
    console.error('Failed to start Stripe Connect:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to start Stripe connection',
    };
  }
};

/** Creates a demo (simulated-payments) account for the signed-in user. */
export const connectDemoStripe = async (): Promise<ActionResult> => {
  const auth = await onAuthenticateUser();
  if (!auth?.user) {
    return { success: false, status: 401, message: 'Not authenticated' };
  }

  const result = await addStripeId(auth.user.id);
  revalidatePath('/settings');
  return {
    success: result.success,
    status: result.status,
    message: result.message,
  };
};

/**
 * Disconnects the signed-in user's own account. Real accounts are also
 * deauthorized on Stripe's side so our access is revoked.
 */
export const stripeDisconnect = async (): Promise<ActionResult> => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return { success: false, status: 401, message: 'Not authenticated' };
    }

    const { id, stripeConnectId } = auth.user;
    const clientId = process.env.NEXT_PUBLIC_STRIPE_CLIENT_ID;

    if (getStripeMode(stripeConnectId) === 'live' && clientId && stripeConnectId) {
      try {
        await stripe.oauth.deauthorize({
          client_id: clientId,
          stripe_user_id: stripeConnectId,
        });
      } catch (error: unknown) {
        // Still disconnect locally; the host can revoke from their dashboard.
        console.error('Stripe deauthorize failed:', error);
      }
    }

    await prismaClient.user.update({
      where: { id },
      data: { stripeConnectId: null, subscription: false },
    });

    revalidatePath('/settings');

    return {
      success: true,
      status: 200,
      message: 'Stripe account disconnected',
    };
  } catch (error: unknown) {
    console.error('Failed to disconnect Stripe account:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to disconnect Stripe account',
    };
  }
};
