'use server';

import { prismaClient } from '@/lib/prismaClient';
import { onAuthenticateUser } from '@/actions/auth';
import { AttendedTypeEnum } from '@prisma/client';
import { isEmailConfigured, sendEmail } from '@/lib/email/client';
import {
  EmailTemplate,
  EmailWebinar,
  missedWebinarEmail,
  offerFollowUpEmail,
  thankYouEmail,
  webinarReminderEmail,
} from '@/lib/email/templates';

export type FollowUpKind = 'REMINDER' | 'MISSED' | 'OFFER' | 'THANK_YOU';

export type FollowUpResult = {
  success: boolean;
  message: string;
  total?: number;
  sent?: number;
  failed?: number;
  skipped?: boolean;
};

const MAX_RECIPIENTS = 200;
const BATCH_SIZE = 10;

const AUDIENCE: Record<FollowUpKind, AttendedTypeEnum[] | null> = {
  // Everyone who registered, regardless of stage.
  REMINDER: null,
  // Registered but never showed up.
  MISSED: [AttendedTypeEnum.REGISTERED],
  // Showed up but did not convert.
  OFFER: [
    AttendedTypeEnum.ATTENDED,
    AttendedTypeEnum.ADDED_TO_CART,
    AttendedTypeEnum.FOLLOW_UP,
    AttendedTypeEnum.BREAKOUT_ROOM,
  ],
  // Already converted.
  THANK_YOU: [AttendedTypeEnum.CONVERTED],
};

export const getFollowUpStatus = async () => {
  const auth = await onAuthenticateUser();
  return { emailConfigured: Boolean(auth?.user && isEmailConfigured()) };
};

export const sendWebinarFollowUp = async (
  webinarId: string,
  kind: FollowUpKind,
): Promise<FollowUpResult> => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return { success: false, message: 'User not authenticated' };
    }

    if (!AUDIENCE.hasOwnProperty(kind)) {
      return { success: false, message: 'Unknown follow-up type' };
    }

    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      include: { presenter: true },
    });

    if (!webinar) {
      return { success: false, message: 'Webinar not found' };
    }

    if (webinar.presenterId !== auth.user.id) {
      return {
        success: false,
        message: 'Only the webinar host can send follow-ups',
      };
    }

    if (!isEmailConfigured()) {
      return {
        success: false,
        skipped: true,
        message:
          'Email is not configured yet. Add RESEND_API_KEY to enable follow-ups.',
      };
    }

    const types = AUDIENCE[kind];
    const attendances = await prismaClient.attendance.findMany({
      where: {
        webinarId,
        ...(types ? { attendedType: { in: types } } : {}),
      },
      include: { user: true },
      take: MAX_RECIPIENTS,
      orderBy: { createdAt: 'asc' },
    });

    if (attendances.length === 0) {
      return {
        success: true,
        message: 'No matching attendees to email for this follow-up',
        total: 0,
        sent: 0,
        failed: 0,
      };
    }

    const emailWebinar: EmailWebinar = {
      id: webinar.id,
      title: webinar.title,
      startTime: webinar.startTime,
      hostName: webinar.presenter.name,
      ctaLabel: webinar.ctaLabel,
      ctaUrl: webinar.ctaUrl,
      couponCode: webinar.couponCode,
      couponEnabled: webinar.couponEnabled,
      recordingUrl: webinar.recordingUrl,
    };

    const build = (
      name: string,
      leftAt: Date | null,
    ): EmailTemplate => {
      switch (kind) {
        case 'REMINDER':
          return webinarReminderEmail(emailWebinar, name);
        case 'MISSED':
          return missedWebinarEmail(emailWebinar, name);
        case 'OFFER':
          return offerFollowUpEmail(emailWebinar, name, leftAt);
        case 'THANK_YOU':
          return thankYouEmail(emailWebinar, name);
      }
    };

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < attendances.length; i += BATCH_SIZE) {
      const batch = attendances.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map((attendance) => {
          const { subject, html } = build(
            attendance.user.name,
            attendance.leftAt,
          );
          return sendEmail({ to: attendance.user.email, subject, html });
        }),
      );
      for (const result of results) {
        if (result.sent) sent += 1;
        else failed += 1;
      }
    }

    return {
      success: sent > 0,
      total: attendances.length,
      sent,
      failed,
      message:
        failed === 0
          ? `Sent ${sent} email${sent === 1 ? '' : 's'}`
          : `Sent ${sent} of ${attendances.length} emails (${failed} failed)`,
    };
  } catch (error: unknown) {
    console.error('Error sending follow-ups:', error);
    return { success: false, message: 'Failed to send follow-ups' };
  }
};
