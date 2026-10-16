import { sendEmail, SendEmailResult } from './client';
import { EmailWebinar, registrationConfirmationEmail } from './templates';

/**
 * Sends the "you're registered" email. Never throws and no-ops without
 * RESEND_API_KEY, so it is safe to call inside the registration flow.
 */
export const sendRegistrationConfirmation = async (
  webinar: EmailWebinar,
  attendee: { name: string; email: string },
): Promise<SendEmailResult> => {
  const { subject, html } = registrationConfirmationEmail(
    webinar,
    attendee.name,
  );
  return sendEmail({ to: attendee.email, subject, html });
};
