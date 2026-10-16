'use server';

import { prismaClient } from '@/lib/prismaClient';
import { onAuthenticateUser } from '@/actions/auth';

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string | null;
  link: string | null;
  read: boolean;
  createdAt: string;
};

export type NotificationInput = {
  userId: string;
  type: string;
  title: string;
  message?: string;
  link?: string;
};

/**
 * Internal helper used by other server actions to record an event.
 * Never throws: a failed notification must not break the main flow
 * (it also tolerates the table not existing yet).
 */
export const createNotification = async (input: NotificationInput) => {
  try {
    await prismaClient.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title.slice(0, 255),
        message: input.message ?? null,
        link: input.link ?? null,
      },
    });
  } catch (error: unknown) {
    console.error('Failed to create notification:', error);
  }
};

export const getNotifications = async (): Promise<{
  items: NotificationItem[];
  unread: number;
}> => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user) return { items: [], unread: 0 };

    const [rows, unread] = await Promise.all([
      prismaClient.notification.findMany({
        where: { userId: auth.user.id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      prismaClient.notification.count({
        where: { userId: auth.user.id, read: false },
      }),
    ]);

    return {
      items: rows.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link,
        read: n.read,
        createdAt: n.createdAt.toISOString(),
      })),
      unread,
    };
  } catch (error: unknown) {
    console.error('Failed to load notifications:', error);
    return { items: [], unread: 0 };
  }
};

export const markNotificationRead = async (id: string) => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user) return { success: false };

    // userId in the filter guarantees users can only touch their own rows.
    await prismaClient.notification.updateMany({
      where: { id, userId: auth.user.id },
      data: { read: true },
    });
    return { success: true };
  } catch (error: unknown) {
    console.error('Failed to mark notification read:', error);
    return { success: false };
  }
};

export const markAllNotificationsRead = async () => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user) return { success: false };

    await prismaClient.notification.updateMany({
      where: { userId: auth.user.id, read: false },
      data: { read: true },
    });
    return { success: true };
  } catch (error: unknown) {
    console.error('Failed to mark notifications read:', error);
    return { success: false };
  }
};
