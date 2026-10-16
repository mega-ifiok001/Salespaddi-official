import { randomUUID } from 'crypto';
import { prismaClient } from '@/lib/prismaClient';
import { DEMO_ACCOUNT_PREFIX } from '@/lib/stripe/mode';

/**
 * Gives a user a fabricated "demo" Stripe account so they can explore the
 * product without real payments. Demo accounts never move money: purchases
 * on their webinars are simulated and clearly labelled as such.
 *
 * Deliberately NOT a server action (no 'use server'), so it can't be invoked
 * from the browser with an arbitrary user id. Used on signup in auth.ts and
 * by the authenticated connectDemoStripe action.
 */
export const addStripeId = async (userId: string) => {
  try {
    if (!userId) {
      return { status: 400, success: false, message: 'User ID is required' };
    }

    const existingUser = await prismaClient.user.findUnique({
      where: { id: userId },
      select: { stripeConnectId: true },
    });

    if (existingUser?.stripeConnectId) {
      return {
        status: 200,
        success: true,
        message: 'Stripe account already connected',
        stripeConnectId: existingUser.stripeConnectId,
      };
    }

    const demoStripeId = `${DEMO_ACCOUNT_PREFIX}${randomUUID().replace(/-/g, '')}`;

    const updatedUser = await prismaClient.user.update({
      where: { id: userId },
      data: { stripeConnectId: demoStripeId, subscription: true },
    });

    return {
      status: 200,
      success: true,
      message: 'Demo Stripe account created',
      stripeConnectId: updatedUser.stripeConnectId,
    };
  } catch (error: unknown) {
    console.error('Failed to add demo Stripe ID:', error);
    return {
      status: 500,
      success: false,
      message: 'Failed to connect your Stripe account',
    };
  }
};
