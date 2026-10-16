export type PricingTier = {
  id: 'starter' | 'pro' | 'scale';
  name: string;
  price: string;
  period: string;
  description: string;
  cta: string;
  href: string;
  featured?: boolean;
  features: string[];
};

/**
 * PLACEHOLDER PRICING: replace with your real plans and prices before
 * launch. Nothing here is wired to Stripe billing.
 */
export const pricingTiers: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    period: '/month',
    description: 'Try the platform and run your first webinar.',
    cta: 'Start free',
    href: '/sign-up',
    features: [
      'Live webinars with chat',
      'Attendee pipeline',
      'Webinar replays',
      'Interactive demo access',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$49',
    period: '/month',
    description: 'For hosts who sell regularly and want automation.',
    cta: 'Get started',
    href: '/sign-up',
    featured: true,
    features: [
      'Everything in Starter',
      'AI voice agents',
      'Automated email follow-ups',
      'Live revenue and conversion ticker',
      'Book-a-call and Buy-now CTAs',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    price: '$149',
    period: '/month',
    description: 'For teams running many webinars at once.',
    cta: 'Get started',
    href: '/sign-up',
    features: [
      'Everything in Pro',
      'Higher usage limits',
      'Priority support',
      'Onboarding help',
    ],
  },
];

export type ComparisonRow = {
  feature: string;
  values: Record<'starter' | 'pro' | 'scale', boolean | string>;
};

/** PLACEHOLDER: keep in sync with pricingTiers above. */
export const comparisonRows: ComparisonRow[] = [
  {
    feature: 'Live webinars & chat',
    values: { starter: true, pro: true, scale: true },
  },
  {
    feature: 'Attendee pipeline',
    values: { starter: true, pro: true, scale: true },
  },
  {
    feature: 'Recordings & replays',
    values: { starter: true, pro: true, scale: true },
  },
  {
    feature: 'AI voice agents',
    values: { starter: false, pro: true, scale: true },
  },
  {
    feature: 'Email follow-ups',
    values: { starter: false, pro: true, scale: true },
  },
  {
    feature: 'Live revenue ticker',
    values: { starter: false, pro: true, scale: true },
  },
  {
    feature: 'Usage limits',
    values: { starter: 'Standard', pro: 'Standard', scale: 'Higher' },
  },
  {
    feature: 'Support',
    values: { starter: 'Community', pro: 'Email', scale: 'Priority' },
  },
];
