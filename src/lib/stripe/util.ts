/** Name of the httpOnly cookie that carries the OAuth anti-CSRF nonce. */
export const STRIPE_OAUTH_STATE_COOKIE = 'stripe_oauth_state';

export const getAppBaseUrl = () =>
  (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    'http://localhost:3000'
  ).replace(/\/$/, '');

/**
 * Stripe Connect OAuth URL. `path` must match a redirect URI registered in
 * your Stripe Connect settings, e.g. `api/stripe-connect`.
 */
export const getStripeOAuthLink = (path: string, state: string) => {
  const clientId = process.env.NEXT_PUBLIC_STRIPE_CLIENT_ID;

  if (!clientId) {
    throw new Error('Stripe Client ID is not configured');
  }

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: 'read_write',
    redirect_uri: `${getAppBaseUrl()}/${path}`,
    state,
  });

  return `https://connect.stripe.com/oauth/authorize?${params.toString()}`;
};
