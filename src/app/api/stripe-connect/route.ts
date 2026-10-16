import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prismaClient } from '@/lib/prismaClient';
import { onAuthenticateUser } from '@/actions/auth';
import { STRIPE_OAUTH_STATE_COOKIE } from '@/lib/stripe/util';

type Outcome = 'connected' | 'denied' | 'error' | 'invalid_state' | 'in_use';

const backToSettings = (request: NextRequest, outcome: Outcome) => {
  const url = new URL('/settings', request.url);
  url.searchParams.set('stripe', outcome);
  const response = NextResponse.redirect(url);
  // The nonce is single-use whatever happens.
  response.cookies.delete(STRIPE_OAUTH_STATE_COOKIE);
  return response;
};

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const code = params.get('code');
    const state = params.get('state');

    if (params.get('error')) {
      return backToSettings(request, 'denied');
    }

    // /api is a public route in middleware, so authenticate here.
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    // CSRF protection: the state must be the nonce we issued to THIS user.
    const cookieValue = request.cookies.get(STRIPE_OAUTH_STATE_COOKIE)?.value;
    const [cookieUserId, cookieNonce] = (cookieValue ?? '').split(':');
    if (
      !code ||
      !state ||
      !cookieNonce ||
      cookieNonce !== state ||
      cookieUserId !== auth.user.id
    ) {
      return backToSettings(request, 'invalid_state');
    }

    const response = await stripe.oauth.token({
      grant_type: 'authorization_code',
      code,
    });

    const stripeUserId = response.stripe_user_id;
    if (!stripeUserId) {
      throw new Error('Stripe user ID not found in response');
    }

    // One Stripe account must not be linked to two different hosts.
    const inUse = await prismaClient.user.findFirst({
      where: { stripeConnectId: stripeUserId, NOT: { id: auth.user.id } },
      select: { id: true },
    });
    if (inUse) {
      return backToSettings(request, 'in_use');
    }

    await prismaClient.user.update({
      where: { id: auth.user.id },
      data: { stripeConnectId: stripeUserId, subscription: true },
    });

    return backToSettings(request, 'connected');
  } catch (error: unknown) {
    console.error('Error in Stripe Connect callback:', error);
    return backToSettings(request, 'error');
  }
}
