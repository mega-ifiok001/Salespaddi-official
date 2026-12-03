import { prismaClient } from '@/lib/prismaClient';

export type NotificationInput = {
  userId: string;
  type: string;
  title: string;
  message?: string;
  link?: string;
};

/** Internal server helper; never expose a caller-controlled userId as an action. */
export const createNotification = async (input: NotificationInput) => {
  try {
    await prismaClient.notification.create({
      data: {
        userId: input.userId,
        type: input.type.slice(0, 50),
        title: input.title.slice(0, 255),
        message: input.message ?? null,
        link: input.link?.slice(0, 500) ?? null,
      },
    });
  } catch (error: unknown) {
    console.error('Failed to create notification:', error);
  }
};
