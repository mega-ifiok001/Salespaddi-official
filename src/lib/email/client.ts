import { Resend } from 'resend';

export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
};

export type SendEmailResult = {
  sent: boolean;
  skipped?: boolean;
  error?: string;
};

const DEFAULT_FROM = 'Salespaddi <onboarding@resend.dev>';

let cachedClient: Resend | null = null;

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

const getClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!cachedClient) cachedClient = new Resend(apiKey);
  return cachedClient;
};

/**
 * Sends a single email through Resend.
 * Gracefully no-ops (skipped: true) when RESEND_API_KEY is not set,
 * and never throws — callers get a result object instead.
 */
export const sendEmail = async ({
  to,
  subject,
  html,
}: SendEmailInput): Promise<SendEmailResult> => {
  const client = getClient();
  if (!client) {
    return { sent: false, skipped: true };
  }

  try {
    const { error } = await client.emails.send({
      from: process.env.RESEND_FROM_EMAIL || DEFAULT_FROM,
      to,
      subject,
      html,
    });

    if (error) {
      console.error('Resend error:', error);
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (err: unknown) {
    console.error('Email send failed:', err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Failed to send email',
    };
  }
};
