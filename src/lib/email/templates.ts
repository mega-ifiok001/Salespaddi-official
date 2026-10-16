export type EmailWebinar = {
  id: string;
  title: string;
  startTime: Date;
  hostName: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  couponCode?: string | null;
  couponEnabled?: boolean;
  recordingUrl?: string | null;
};

export type EmailTemplate = {
  subject: string;
  html: string;
};

export const getAppUrl = () =>
  (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(
    /\/$/,
    '',
  );

export const getWebinarLink = (webinarId: string) =>
  `${getAppUrl()}/live-webinar/${webinarId}`;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('en-US', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(date) + ' UTC';

const layout = (heading: string, body: string, buttonLabel: string, href: string) => `
<div style="background:#f4f6f5;padding:24px;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;color:#14211b;">
    <h1 style="font-size:22px;margin:0 0 16px;">${escapeHtml(heading)}</h1>
    <div style="font-size:15px;line-height:1.6;">${body}</div>
    <p style="margin:28px 0 0;">
      <a href="${escapeHtml(href)}" style="background:#14211b;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;display:inline-block;font-weight:bold;">${escapeHtml(buttonLabel)}</a>
    </p>
    <p style="font-size:12px;color:#6b7280;margin:28px 0 0;">Sent via Salespaddi.</p>
  </div>
</div>`;

const greet = (name: string) => `<p>Hi ${escapeHtml(name || 'there')},</p>`;

const couponLine = (webinar: EmailWebinar) =>
  webinar.couponEnabled && webinar.couponCode
    ? `<p>Use code <strong>${escapeHtml(webinar.couponCode)}</strong> at checkout for a special discount.</p>`
    : '';

export const registrationConfirmationEmail = (
  webinar: EmailWebinar,
  attendeeName: string,
): EmailTemplate => ({
  subject: `You're registered: ${webinar.title}`,
  html: layout(
    "You're in!",
    `${greet(attendeeName)}
     <p>You're registered for <strong>${escapeHtml(webinar.title)}</strong> hosted by ${escapeHtml(webinar.hostName)}.</p>
     <p><strong>When:</strong> ${escapeHtml(formatDate(webinar.startTime))}</p>
     <p>Save this email — your link to join is below.</p>`,
    'Go to webinar page',
    getWebinarLink(webinar.id),
  ),
});

export const webinarReminderEmail = (
  webinar: EmailWebinar,
  attendeeName: string,
): EmailTemplate => ({
  subject: `Reminder: ${webinar.title} starts soon`,
  html: layout(
    'Your webinar starts soon',
    `${greet(attendeeName)}
     <p>This is a reminder that <strong>${escapeHtml(webinar.title)}</strong> is scheduled for:</p>
     <p><strong>${escapeHtml(formatDate(webinar.startTime))}</strong></p>
     <p>Join a few minutes early so you don't miss the start.</p>`,
    'Join the webinar',
    getWebinarLink(webinar.id),
  ),
});

export const missedWebinarEmail = (
  webinar: EmailWebinar,
  attendeeName: string,
): EmailTemplate => {
  const hasReplay = Boolean(webinar.recordingUrl);
  return {
    subject: `You missed ${webinar.title} — ${hasReplay ? 'watch the replay' : 'catch up here'}`,
    html: layout(
      'Sorry we missed you',
      `${greet(attendeeName)}
       <p>You registered for <strong>${escapeHtml(webinar.title)}</strong>, but we didn't see you in the room.</p>
       <p>${hasReplay ? 'The replay is ready — watch it whenever suits you.' : 'Visit the webinar page for the latest.'}</p>
       ${couponLine(webinar)}`,
      hasReplay ? 'Watch the replay' : 'Open webinar page',
      getWebinarLink(webinar.id),
    ),
  };
};

export const offerFollowUpEmail = (
  webinar: EmailWebinar,
  attendeeName: string,
  leftAt?: Date | null,
): EmailTemplate => {
  const leftLine = leftAt
    ? `<p>We noticed you left at ${escapeHtml(formatDate(leftAt))} — before the offer was shared.</p>`
    : `<p>Thanks for joining <strong>${escapeHtml(webinar.title)}</strong>. In case you didn't get to the offer, here it is again.</p>`;
  const label = webinar.ctaLabel || 'See the offer';
  const href = webinar.ctaUrl || getWebinarLink(webinar.id);

  return {
    subject: `Your offer from ${webinar.title}`,
    html: layout(
      "Don't miss the offer",
      `${greet(attendeeName)}
       ${leftLine}
       ${couponLine(webinar)}`,
      label,
      href,
    ),
  };
};

export const thankYouEmail = (
  webinar: EmailWebinar,
  attendeeName: string,
): EmailTemplate => ({
  subject: `Thank you — ${webinar.title}`,
  html: layout(
    'Thank you!',
    `${greet(attendeeName)}
     <p>Thanks for taking the next step after <strong>${escapeHtml(webinar.title)}</strong>. We truly appreciate it.</p>
     <p>${escapeHtml(webinar.hostName)} will be in touch with anything you need next.</p>`,
    'Revisit the webinar',
    getWebinarLink(webinar.id),
  ),
});
