/**
 * Marketing content for the public landing page and /demo.
 * Edit this file to change copy without touching components.
 */

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company?: string;
};

/**
 * Real, verified customer quotes only. The Testimonials section renders
 * nothing while this array is empty, so no fake social proof is shown.
 */
export const testimonials: Testimonial[] = [];

export type UseCase = {
  title: string;
  audience: string;
  problem: string;
  how: string[];
};

/** Illustrative scenarios: they describe workflows, not customer results. */
export const useCases: UseCase[] = [
  {
    title: 'Coaches & course creators',
    audience: 'Selling a program or cohort',
    problem:
      'Running the same pitch webinar every week is exhausting, and replays are never followed up.',
    how: [
      'Host live, then let the replay keep selling with the same offer attached',
      'Email no-shows and attendees who did not buy straight from the pipeline',
      'Let an AI agent answer common questions after the stream ends',
    ],
  },
  {
    title: 'SaaS & product teams',
    audience: 'Demos that convert trials',
    problem:
      'Demo no-shows and cold follow-ups mean good leads quietly drop out of the funnel.',
    how: [
      'See every registrant move through Registered, Attended and Converted',
      'Trigger reminders and a "you missed it" email in one click',
      'Use a Book-a-call CTA to hand warm leads to sales',
    ],
  },
  {
    title: 'Agencies & consultants',
    audience: 'Lead generation for clients',
    problem: 'Proving webinar ROI to a client takes spreadsheets and guesswork.',
    how: [
      'Track registrations, attendance and conversions per webinar',
      'Watch live conversion activity while you present',
      'Reuse recordings as evergreen replay funnels',
    ],
  },
];

export type Integration = {
  name: string;
  role: string;
};

/** Technologies SalesPaddi is actually built on. */
export const integrations: Integration[] = [
  { name: 'Stripe', role: 'Payments' },
  { name: 'Vapi', role: 'AI voice agents' },
  { name: 'Stream', role: 'Live video & chat' },
  { name: 'Clerk', role: 'Authentication' },
  { name: 'Resend', role: 'Email follow-ups' },
];

export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: 'What is SalesPaddi?',
    answer:
      'SalesPaddi is a webinar and sales platform. You host a live webinar, attach an offer, and track every attendee through a pipeline from registration to purchase. AI agents and email follow-ups help you re-engage people afterwards.',
  },
  {
    question: 'Do attendees need an account to join?',
    answer:
      'No. Attendees register with their name and email on your webinar page. Only hosts sign in to the dashboard.',
  },
  {
    question: 'What happens to my webinar after it ends?',
    answer:
      'The live stream is recorded and the replay appears on your webinar page with your call-to-action attached, so it can keep working as an evergreen funnel. Recordings can take a little while to process.',
  },
  {
    question: 'How do follow-up emails work?',
    answer:
      'From a webinar pipeline you can send reminders, "you missed it" emails, offer follow-ups and thank-you emails to the matching group of attendees. Email sending turns on once an email provider key is configured.',
  },
  {
    question: 'What does the AI agent do?',
    answer:
      'You create a voice assistant, tailor its prompt and first message, and attach it to a webinar. You can also test-drive it from the dashboard before going live.',
  },
  {
    question: 'Can I try it before paying?',
    answer:
      'Yes. Open the interactive demo to see a simulated webinar, or create a free account and set up your own.',
  },
];
