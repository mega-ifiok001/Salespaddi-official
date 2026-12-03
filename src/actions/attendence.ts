'use server';

import { prismaClient } from '@/lib/prismaClient';
import { AttendanceData } from '@/lib/type';
import { AttendedTypeEnum, CtaTypeEnum, CallStatusEnum } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { sendRegistrationConfirmation } from '@/lib/email/send';
import { getAuthenticatedAppUser } from '@/lib/serverAuth';
import {
  getRegisteredAttendeeId,
  hasAttendeeSession,
  setAttendeeSession,
} from '@/lib/attendeeSession';

export const getWebinarAttendence = async (
  webinarId: string,
  options: {
    includeUsers?: boolean;
    userLimit?: number;
  } = { includeUsers: true, userLimit: 100 },
) => {
  try {
    const auth = await getAuthenticatedAppUser();
    if (!auth) return { success: false, status: 401, message: 'Unauthorized' };
    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: {
        id: true, 
        ctaType: true,
        tags: true,
        presenterId: true,
        _count: {
          select: {
            attendances: true,
          },
        },
      },
    });

    if (!webinar) {
      return { success: false, status: 404, message: 'Webinar not found' };
    }
    if (webinar.presenterId !== auth.id) {
      return { success: false, status: 403, message: 'Only the host can view attendee details' };
    }

    const attendanceCounts = await prismaClient.attendance.groupBy({
      by: ['attendedType'],
      where: { webinarId },
      _count: {
        attendedType: true,
      },
    });

    const result: Record<AttendedTypeEnum, AttendanceData> = {} as Record<
      AttendedTypeEnum,
      AttendanceData
    >;

    for (const type of Object.values(AttendedTypeEnum)) {
      if (
        type === AttendedTypeEnum.ADDED_TO_CART &&
        webinar.ctaType === CtaTypeEnum.BOOK_A_CALL
      )
        continue;

      if (
        type === AttendedTypeEnum.BREAKOUT_ROOM &&
        webinar.ctaType !== CtaTypeEnum.BOOK_A_CALL
      )
        continue;

      const countItem = attendanceCounts.find((item) => {
        if (
          webinar.ctaType === CtaTypeEnum.BOOK_A_CALL &&
          type === AttendedTypeEnum.BREAKOUT_ROOM &&
          item.attendedType === AttendedTypeEnum.ADDED_TO_CART
        ) {
          return true;
        }
        return item.attendedType === type;
      });

      result[type] = {
        count: countItem ? countItem._count.attendedType : 0,
        users: [],
      };
    }

    const includeUsers = options?.includeUsers === true;
    const requestedLimit = Number(options?.userLimit ?? 100);
    const userLimit = Number.isFinite(requestedLimit)
      ? Math.max(1, Math.min(Math.floor(requestedLimit), 100))
      : 100;

    if (includeUsers) {
      for (const type of Object.values(AttendedTypeEnum)) {
        if (
          (type === AttendedTypeEnum.ADDED_TO_CART &&
            webinar.ctaType === CtaTypeEnum.BOOK_A_CALL) ||
          (type === AttendedTypeEnum.BREAKOUT_ROOM &&
            webinar.ctaType !== CtaTypeEnum.BOOK_A_CALL)
        ) {
          continue;
        }
        const queryType =
          webinar.ctaType === CtaTypeEnum.BOOK_A_CALL &&
          type === AttendedTypeEnum.BREAKOUT_ROOM
            ? AttendedTypeEnum.ADDED_TO_CART
            : type;

        if (result[type].count > 0) {
          const attendances = await prismaClient.attendance.findMany({
            where: {
              webinarId,
              attendedType: queryType,
            },
            include: {
              user: {
                select: { id: true, name: true, email: true, callStatus: true, createdAt: true, updatedAt: true },
              },
            },
            take: userLimit,
            orderBy: {
              createdAt: 'desc',
            },
          });

          result[type].users = attendances.map((attendance) => ({
            id: attendance.user.id,
            name: attendance.user.name,
            email: attendance.user.email,
            attendedAt: attendance.joinedAt,
            stripeConnectId: null,
            callStatus: attendance.user.callStatus,
            createdAt: attendance.user.createdAt,
            updatedAt: attendance.user.updatedAt,
          }));
        }
      }
    }

    return {
      success: true,
      data: result,
      ctaType: webinar.ctaType,
      tags: webinar.tags || [],
      presenter: { id: webinar.presenterId },
    };
  } catch (error: unknown) {
    console.error('Error fetching webinar attendance data:', error);
    return {
      success: false,
      message: 'Failed to fetch webinar attendance',
    };
  }
};

export const registerAttendee = async ({
  email,
  name,
  webinarId,
}: {
  email: string;
  name: string;
  webinarId: string;
}) => {
  try {
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedName = name?.trim();
    if (
      !webinarId ||
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedEmail.length > 320 ||
      !normalizedName ||
      normalizedName.length > 100
    ) {
      return {
        success: false,
        status: 400,
        message: 'Missing required parameters',
      };
    }

    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      include: { presenter: true },
    });
    if (!webinar) {
      return {
        success: false,
        status: 404,
        message: 'Webinar not found',
      };
    }
    if (webinar.webinarStatus === 'CANCELLED' || webinar.webinarStatus === 'ENDED') {
      return { success: false, status: 410, message: 'This webinar is no longer accepting registrations.' };
    }

    const registeredAttendeeId = await getRegisteredAttendeeId(webinarId);
    const existingAttendance = registeredAttendeeId
      ? await prismaClient.attendance.findUnique({
          where: {
            attendeeId_webinarId: {
              attendeeId: registeredAttendeeId,
              webinarId,
            },
          },
          include: { user: true },
        })
      : null;

    if (
      existingAttendance &&
      existingAttendance.user.email.toLowerCase() === normalizedEmail
    ) {
      return {
        success: true,
        status: 200,
        data: existingAttendance,
        message: 'You are already registered for this webinar',
      };
    }

    // Each public registration gets a distinct attendee identity. Email is
    // contact data only and cannot be used to claim someone else's Stream ID.
    const attendance = await prismaClient.$transaction(async (tx) => {
      const attendee = await tx.attendee.create({
        data: { email: normalizedEmail, name: normalizedName },
      });
      return tx.attendance.create({
        data: {
          attendedType: AttendedTypeEnum.REGISTERED,
          attendeeId: attendee.id,
          webinarId,
        },
        include: { user: true },
      });
    });
    await setAttendeeSession(webinarId, attendance.user.id);

    revalidatePath(`/live-webinar/${webinarId}`);

    // Best-effort confirmation email: never blocks or fails registration,
    // and is skipped automatically when RESEND_API_KEY is not set.
    await sendRegistrationConfirmation(
      {
        id: webinar.id,
        title: webinar.title,
        startTime: webinar.startTime,
        hostName: webinar.presenter.name,
      },
      { name: attendance.user.name, email: attendance.user.email },
    );

    return {
      success: true,
      status: 200,
      data: attendance,
      message: 'Successfully Registered',
    };
  } catch (error: unknown) {
    console.error('Registration Error:', error);
    return {
      success: false,
      status: 500,
      error: error,
      message: 'Something went wrong',
    };
  }
};

export const changeAttendenceType = async (
  attendeeId: string,
  webinarId: string,
  attendeeType: AttendedTypeEnum,
) => {
  try {
    const auth = await getAuthenticatedAppUser();
    if (!auth) return { success: false, status: 401, message: 'Unauthorized' };
    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: { presenterId: true },
    });
    if (!webinar || webinar.presenterId !== auth.id) {
      return { success: false, status: 403, message: 'Only the host can update attendee status' };
    }
    const attendance = await prismaClient.attendance.update({
      where: {
        attendeeId_webinarId: {
          attendeeId,
          webinarId,
        },
      },
      data: {
        attendedType: attendeeType,
      },
    });

    return {
      success: true,
      status: 200,
      message: 'Attendance type updated sucessfully',
      data: attendance,
    };
  } catch (error: unknown) {
    console.error('Error updating attendence type: ', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to update attendence type',
    };
  }
};

export const getAttendeeById = async (id: string, webinarId: string) => {
  try {
    if (!(await hasAttendeeSession(webinarId, id))) {
      return { status: 403, success: false, message: 'Attendee session required' };
    }
    const attendance = await prismaClient.attendance.findUnique({
      where: { attendeeId_webinarId: { attendeeId: id, webinarId } },
      select: { user: { select: { id: true, name: true, callStatus: true } } },
    });

    if (!attendance) {
      return {
        status: 404,
        success: false,
        message: 'Attendee not found',
      };
    }

    return {
      success: true,
      status: 200,
      message: 'Get attendee details successfully',
      data: attendance.user,
    };
  } catch (error: unknown) {
    console.log('Error', error);
    return {
      status: 500,
      success: false,
      message: 'Something went wrong',
    };
  }
};

export const changeCallStatus = async (
  attendeeId: string,
  webinarId: string,
  callStatus: CallStatusEnum,
) => {
  try {
    if (!(await hasAttendeeSession(webinarId, attendeeId))) {
      return { success: false, status: 403, message: 'Attendee session required' };
    }
    const attendance = await prismaClient.attendance.findUnique({
      where: { attendeeId_webinarId: { attendeeId, webinarId } },
      select: { user: { select: { callStatus: true } } },
    });
    if (!attendance) {
      return { success: false, status: 404, message: 'Registered attendee not found' };
    }
    const allowedTransition =
      (attendance.user.callStatus === CallStatusEnum.PENDING && callStatus === CallStatusEnum.InProgress) ||
      (attendance.user.callStatus === CallStatusEnum.InProgress && callStatus === CallStatusEnum.COMPLETED);
    if (!allowedTransition) {
      return { success: false, status: 409, message: 'Invalid call status transition' };
    }
    await prismaClient.attendee.updateMany({
      where: { id: attendeeId, Attendance: { some: { webinarId } } },
      data: { callStatus },
    });

    return {
      success: true,
      status: 200,
      message: 'Call status updated successfully',
    };
  } catch (error: unknown) {
    console.error('Error updating call status: ', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to update call status',
    };
  }
};
