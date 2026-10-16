export type StripeMode = 'none' | 'demo' | 'live';

/** Accounts created by the demo connect flow are prefixed with this. */
export const DEMO_ACCOUNT_PREFIX = 'acct_demo_';

/**
 * none: host has no Stripe account.
 * demo: fabricated account, purchases are simulated and no money moves.
 * live: a real connected Stripe account obtained through Stripe OAuth.
 */
export const getStripeMode = (stripeConnectId?: string | null): StripeMode => {
  if (!stripeConnectId) return 'none';
  return stripeConnectId.startsWith(DEMO_ACCOUNT_PREFIX) ? 'demo' : 'live';
};

/** All currencies in CurrencyEnum (USD, EUR, GBP, CAD, AUD, INR) use 2 decimals. */
export const toMinorUnits = (amount: number) => Math.round(amount * 100);
