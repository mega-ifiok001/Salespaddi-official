export type ChatLine = { at: number; name: string; text: string };

// Scripted, illustrative chat. Nothing here is real attendee data.
export const SCRIPT: ChatLine[] = [
  { at: 2, name: 'Amara', text: 'Hi everyone, excited to be here!' },
  { at: 5, name: 'Tunde', text: 'Will the replay be available afterwards?' },
  { at: 8, name: 'Host', text: 'Yes. Everyone registered gets the replay link.' },
  { at: 12, name: 'Chloe', text: 'How does the offer work at the end?' },
  {
    at: 15,
    name: 'AI Agent',
    text: 'A Buy Now button appears on screen when the host reveals the offer.',
  },
  { at: 19, name: 'Ken', text: 'Interested. Can I book a call instead?' },
];

export const DEMO_LENGTH = 24; // seconds
export const OFFER_AT = 16; // seconds
export const REGISTERED = 128;

export type Funnel = {
  registered: number;
  attended: number;
  carted: number;
  converted: number;
};

/** Deterministic simulated funnel for second `t` of the demo. */
export const funnelAt = (t: number, boughtByYou: boolean): Funnel => {
  const attended = Math.min(REGISTERED, Math.round(40 + t * 3.4));
  const sinceOffer = Math.max(0, t - OFFER_AT);
  const carted = t >= OFFER_AT ? Math.min(attended, Math.round(sinceOffer * 3)) : 0;
  const converted =
    (t >= OFFER_AT ? Math.min(carted, Math.round(sinceOffer * 0.9)) : 0) +
    (boughtByYou ? 1 : 0);
  return { registered: REGISTERED, attended, carted, converted };
};
