'use server';

import { WebinarFormState } from '@/store/useWebinarStore';
import { WebinarStatusEnum } from '@prisma/client';
import { onAuthenticateUser } from './auth';
import { prismaClient } from '@/lib/prismaClient';
import { CtaTypeEnum } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { createNotification } from '@/lib/notifications';
import { getAuthenticatedAppUser } from '@/lib/serverAuth';

type WebinarData = {
  title: string;
  description: string;
  thumbnail: string;
  startTime: Date;
  tags: string[];
  ctaLabel: string;
  ctaType: CtaTypeEnum;
  aiAgentId: string | null;
  lockChat: boolean;
  couponCode: string | null;
  priceId: string | null;
  couponEnabled: boolean;
  presenterId?: string;
};

function combineDateTime(
  date: Date,
  timeStr: string,
  timeFormat: 'AM' | 'PM',
): Date {
  const [hoursStr, minutesStr] = timeStr.split(':');
  let hours = Number.parseInt(hoursStr, 10);
  const minutes = Number.parseInt(minutesStr || '0', 10);

  if (timeFormat === 'PM' && hours < 12) {
    hours += 12;
  } else if (timeFormat === 'AM' && hours === 12) {
    hours = 0;
  }

  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

export const createWebinar = async (formData: WebinarFormState) => {
  try {
    const user = await onAuthenticateUser();
    if (!user?.user?.id) {
      return { status: 401, message: 'Unauthorized' };
    }


    // if (!user.user?.subscription) {
    //   return { status: 402, message: 'Subscription Required' };
    // }
    

    const presenterId = user.user.id;
    console.log('Form Data', formData, presenterId);

    if (formData.cta.ctaType === 'BOOK_A_CALL') {
      if ((user.user?.bookACallWebinarsLimit ?? 0) <= 0) {
        return {
          status: 400,
          message:
            'You have reached your limit for Book-a-Call webinars. Please upgrade your plan.',
        };
      }
    }

    if (!formData.basicInfo.webinarName) {
      return { status: 400, message: 'Webinar Name is required' };
    }

    if (!formData.basicInfo.date) {
      return { status: 400, message: 'Webinar Date is required' };
    }

    if (!formData.basicInfo.time) {
      return { status: 400, message: 'Webinar Time is required' };
    }

    const combinedDataTime = combineDateTime(
      formData.basicInfo.date,
      formData.basicInfo.time,
      formData.basicInfo.timeFormat || 'AM',
    );
    // const now = new Date();

    // if (combinedDataTime < now) {
    //   return {
    //     status: 400,
    //     message: 'Webinar Date and Time must be in the future',
    //   };
    // }

    const data: WebinarData = {
      title: formData.basicInfo.webinarName,
      description: formData.basicInfo.description || '',
      thumbnail: formData.basicInfo.thumbnail || '',
      startTime: combinedDataTime,
      tags: formData.cta.tags || [],
      ctaLabel: formData.cta.ctaLabel || '',
      ctaType: formData.cta.ctaType as CtaTypeEnum,
      aiAgentId: formData.cta.aiAgent || null,
      lockChat: formData.additionalInfo.lockChat || false,
      couponCode: formData.additionalInfo.couponEnabled
        ? formData.additionalInfo.couponCode ?? null
        : null,
      priceId: formData.cta.priceId || null,
      couponEnabled: formData.additionalInfo.couponEnabled || false,
    };

    const result = await prismaClient.$transaction(async (tx) => {
      const webinar = await tx.webinar.create({
        data: {
          ...data,
          presenterId: presenterId!,
        },
      });

      if (formData.cta.ctaType === 'BOOK_A_CALL') {
        await tx.user.update({
          where: {
            id: presenterId!,
          },
          data: {
            bookACallWebinarsLimit: {
              decrement: 1,
            },
          },
        });
      }

      return webinar;
    });

    await createNotification({
      userId: presenterId!,
      type: 'WEBINAR_CREATED',
      title: 'Webinar created',
      message: `"${result.title}" is scheduled.`,
      link: '/webinars',
    });

    revalidatePath('/');
    return {
      status: 200,
      message: 'Webinar created successfully',
      webinarId: result.id,
      webinarLink: `/live-webinar/${result.id}`,
    };
  } catch (error) {
    console.error('Error creating webinar:', error);
    return { status: 500, message: 'Failed to create webinar' };
  }
};

export const updateWebinar = async (
  webinarId: string,
  formData: WebinarFormState,
) => {
  try {
    const user = await onAuthenticateUser();
    if (!user?.user?.id) {
      return { status: 401, message: 'Unauthorized' };
    }

    if (!user.user.subscription) {
      return { status: 402, message: 'Subscription Required' };
    }

    const presenterId = user.user.id;
    console.log('Update Form Data', formData, presenterId, webinarId);

    const existingWebinar = await prismaClient.webinar.findUnique({
      where: {
        id: webinarId,
      },
    });

    if (!existingWebinar) {
      return { status: 404, message: 'Webinar not found' };
    }

    if (existingWebinar.presenterId !== presenterId) {
      return {
        status: 403,
        message: 'Forbidden: You can only update your own webinars',
      };
    }

    const isChangingToBooKACall =
      existingWebinar.ctaType !== 'BOOK_A_CALL' &&
      formData.cta.ctaType === 'BOOK_A_CALL';

    if (isChangingToBooKACall && user.user.bookACallWebinarsLimit <= 0) {
      return {
        status: 400,
        message:
          'You have reached your limit for Book-a-Call webinars. Please upgrade your plan.',
      };
    }

    if (!formData.basicInfo.webinarName) {
      return { status: 400, message: 'Webinar Name is required' };
    }

    if (!formData.basicInfo.date) {
      return { status: 400, message: 'Webinar Date is required' };
    }

    if (!formData.basicInfo.time) {
      return { status: 400, message: 'Webinar Time is required' };
    }

    const combinedDataTime = combineDateTime(
      formData.basicInfo.date,
      formData.basicInfo.time,
      formData.basicInfo.timeFormat || 'AM',
    );

    const updateData: WebinarData = {
      title: formData.basicInfo.webinarName,
      description: formData.basicInfo.description || '',
      thumbnail: formData.basicInfo.thumbnail || '',
      startTime: combinedDataTime,
      tags: formData.cta.tags || [],
      ctaLabel: formData.cta.ctaLabel || 'Webinar',
      ctaType: formData.cta.ctaType as CtaTypeEnum,
      aiAgentId: formData.cta.aiAgent || null,
      lockChat: formData.additionalInfo.lockChat || false,
      couponCode: formData.additionalInfo.couponEnabled
        ? formData.additionalInfo.couponCode ?? null
        : null,
      priceId: formData.cta.priceId || null,
      couponEnabled: formData.additionalInfo.couponEnabled || false,
    };

    // Use transaction to update webinar and user limit
    const result = await prismaClient.$transaction(async (tx) => {
      // Update the webinar
      const updatedWebinar = await tx.webinar.update({
        where: {
          id: webinarId,
        },
        data: updateData,
      });

      // Handle limit changes based on CTA type changes
      if (
        existingWebinar.ctaType === 'BOOK_A_CALL' &&
        formData.cta.ctaType !== 'BOOK_A_CALL'
      ) {
        // Changed from BOOK_A_CALL to something else - refund the limit
        await tx.user.update({
          where: {
            id: presenterId!,
          },
          data: {
            bookACallWebinarsLimit: {
              increment: 1,
            },
          },
        });
      } else if (isChangingToBooKACall) {
        // Changed to BOOK_A_CALL - decrement the limit
        await tx.user.update({
          where: {
            id: presenterId!,
          },
          data: {
            bookACallWebinarsLimit: {
              decrement: 1,
            },
          },
        });
      }

      return updatedWebinar;
    });

    revalidatePath('/');
    revalidatePath(`/live-webinar/${webinarId}`);

    return {
      status: 200,
      message: 'Webinar updated successfully',
      webinarId: result.id,
      webinarLink: `/live-webinar/${result.id}`,
      data: result,
    };
  } catch (error) {
    console.error('Error updating webinar:', error);
    return { status: 500, message: 'Failed to update webinar' };
  }
};

export const getWebinarByPresenterId = async (
  presenterId: string,
  webinarStatus?: string,
) => {
  try {
    const user = await getAuthenticatedAppUser();
    if (!user || user.id !== presenterId) return [];

    let statusFilter: WebinarStatusEnum | undefined;

    switch (webinarStatus) {
      case 'upcoming':
        statusFilter = WebinarStatusEnum.SCHEDULED;
        break;
      case 'ended':
        statusFilter = WebinarStatusEnum.ENDED;
        break;
      default:
        statusFilter = undefined;
    }

    const webinars = await prismaClient.webinar.findMany({
      where: {
        presenterId: presenterId,
        webinarStatus: statusFilter,
      },
      include: {
        presenter: {
          select: {
            id: true,
            stripeConnectId: true,
            email: true,
          },
        },
      },
    });
    return webinars;
  } catch (error) {
    console.error('Error fetching webinars:', error);
    return [];
  }
};

export async function getWebinarById(webinarId: string) {
  try {
    const webinar = await prismaClient.webinar.findUnique({
      where: {
        id: webinarId,
      },
      include: {
        presenter: {
          select: {
            id: true,
            name: true,
            profileImage: true,
            email: true,
          },
        },
      },
    });

    return webinar;
  } catch (error) {
    console.error('Error fetching webinar by ID:', error);
    throw new Error('Webinar not found');
  }
}

export async function changeWebinarStatus(
  webinarId: string,
  status: WebinarStatusEnum,
) {
  try {
    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: { id: true, presenterId: true, startTime: true, webinarStatus: true },
    });
    if (!webinar) {
      return { status: 404, success: false, message: 'Webinar not found' };
    }

    // The public countdown may move a scheduled event into its waiting room,
    // but only after its scheduled start time. Starting/ending remains host-only.
    if (status === WebinarStatusEnum.WAITING_ROOM) {
      if (
        webinar.webinarStatus !== WebinarStatusEnum.SCHEDULED ||
        webinar.startTime > new Date()
      ) {
        return { status: 409, success: false, message: 'Webinar is not ready for the waiting room' };
      }
    } else {
      const user = await getAuthenticatedAppUser();
      if (!user || user.id !== webinar.presenterId) {
        return { status: 403, success: false, message: 'Only the host can change this webinar status' };
      }

      const validTransition =
        (status === WebinarStatusEnum.LIVE && webinar.webinarStatus === WebinarStatusEnum.WAITING_ROOM) ||
        (status === WebinarStatusEnum.ENDED && webinar.webinarStatus === WebinarStatusEnum.LIVE) ||
        (status === WebinarStatusEnum.CANCELLED &&
          (webinar.webinarStatus === WebinarStatusEnum.SCHEDULED ||
            webinar.webinarStatus === WebinarStatusEnum.WAITING_ROOM));
      if (!validTransition) {
        return { status: 409, success: false, message: 'Invalid webinar status transition' };
      }
    }

    const updated = await prismaClient.webinar.updateMany({
      where: { id: webinarId, webinarStatus: webinar.webinarStatus },
      data: { webinarStatus: status },
    });
    if (updated.count !== 1) {
      return { status: 409, success: false, message: 'Webinar status changed; refresh and try again' };
    }
    const result = await prismaClient.webinar.findUnique({ where: { id: webinarId } });
    return {
      status: 200,
      success: true,
      message: 'Webinar status updated successfully',
      data: result,
    };
  } catch (error) {
    console.error('Error updating webinar status:', error);
    return {
      status: 500,
      success: false,
      message: 'Failed to update webinar status',
    };
  }
}

export const deleteWebinar = async (webinarId: string) => {
  try {
    const user = await getAuthenticatedAppUser();
    if (!user) {
      return { status: 401, success: false, message: 'Unauthorized' };
    }
    const webinar = await prismaClient.webinar.deleteMany({
      where: { id: webinarId, presenterId: user.id },
    });
    if (webinar.count === 0) {
      return { status: 404, success: false, message: 'Webinar not found' };
    }
    return {
      status: 200,
      success: true,
      message: 'Webinar deleted successfully',
      data: null,
    };
  } catch (error) {
    console.error('Error deleting webinar status:', error);
    return {
      status: 500,
      success: false,
      message: 'Failed to delete webinar',
    };
  }
};

export const countWebinars = async (presenterId: string) => {
  try {
    const user = await getAuthenticatedAppUser();
    if (!user || user.id !== presenterId) {
      return { status: 401, success: false, message: 'Unauthorized', count: 0 };
    }
    const count = await prismaClient.webinar.count({
      where: {
        presenterId: presenterId,
      },
    });

    return {
      status: 200,
      success: true,
      message: 'Webinars counted successfully',
      count: count,
    };
  } catch (error) {
    console.error('Error counting webinars:', error);
    return {
      status: 500,
      success: false,
      message: 'Failed to count webinars',
      count: 0,
    };
  }
};
