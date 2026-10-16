'use server';

import { onAuthenticateUser } from './auth';
import { countProducts } from './product';
import { countWebinars } from './webinar';
import { prismaClient } from '@/lib/prismaClient';
import {
  AttendedTypeEnum,
  ProductStatusEnum,
  WebinarStatusEnum,
} from '@prisma/client';
import { DashboardStats, LiveWebinarStats } from '@/lib/type';

export const getProductCount = async () => {
  try {
    const user = await onAuthenticateUser();
    if (!user?.user?.id) return 0;
    const result = await countProducts(user.user.id);
    return result.count ?? 0;
  } catch (error) {
    console.error('Error getting product count:', error);
    return 0;
  }
};

export const getWebinarCount = async () => {
  try {
    const user = await onAuthenticateUser();
    if (!user?.user?.id) return 0;
    const result = await countWebinars(user.user.id);
    return result.count ?? 0;
  } catch (error) {
    console.error('Error getting webinar count:', error);
    return 0;
  }
};

const emptyStats: DashboardStats = {
  totalWebinars: 0,
  upcomingWebinars: 0,
  liveWebinars: 0,
  endedWebinars: 0,
  totalProducts: 0,
  totalRegistrations: 0,
  totalAttendees: 0,
  totalConversions: 0,
  conversionRate: 0,
  totalRevenue: 0,
  formattedRevenue: '$0.00',
  agentsCount: 0,
  onboarding: {
    hasWebinar: false,
    hasProduct: false,
    hasAgent: false,
    stripeConnected: false,
    completedSteps: 0,
    totalSteps: 4,
  },
  revenueSeries: [],
  funnel: [],
};

/**
 * Aggregated, real dashboard statistics for the signed-in host.
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const auth = await onAuthenticateUser();
    const userId = auth?.user?.id;
    if (!userId) return emptyStats;

    const now = new Date();

    const [
      totalWebinars,
      upcomingWebinars,
      liveWebinars,
      endedWebinars,
      totalProducts,
      activeProducts,
      attendanceAgg,
    ] = await Promise.all([
      prismaClient.webinar.count({ where: { presenterId: userId } }),
      prismaClient.webinar.count({
        where: {
          presenterId: userId,
          webinarStatus: WebinarStatusEnum.SCHEDULED,
          startTime: { gt: now },
        },
      }),
      prismaClient.webinar.count({
        where: { presenterId: userId, webinarStatus: WebinarStatusEnum.LIVE },
      }),
      prismaClient.webinar.count({
        where: { presenterId: userId, webinarStatus: WebinarStatusEnum.ENDED },
      }),
      prismaClient.product.count({ where: { ownerId: userId } }),
      prismaClient.product.findMany({
        where: { ownerId: userId, status: ProductStatusEnum.ACTIVE },
        select: { id: true, name: true, price: true, totalSales: true },
      }),
      prismaClient.attendance.groupBy({
        by: ['attendedType'],
        where: { webinar: { presenterId: userId } },
        _count: { attendedType: true },
      }),
    ]);

    const countFor = (type: AttendedTypeEnum) =>
      attendanceAgg.find((a) => a.attendedType === type)?._count
        .attendedType ?? 0;

    const totalRegistrations = countFor(AttendedTypeEnum.REGISTERED);
    const totalAttendees = countFor(AttendedTypeEnum.ATTENDED);
    const totalConversions = countFor(AttendedTypeEnum.CONVERTED);

    // Real revenue: sum over all the host's products (price x units sold)
    const totalRevenue = activeProducts.reduce(
      (sum, p) => sum + Number(p.price) * p.totalSales,
      0,
    );

    const revenueSeries = activeProducts
      .filter((p) => p.totalSales > 0)
      .map((p) => ({
        name: p.name.length > 10 ? `${p.name.slice(0, 10)}…` : p.name,
        revenue: Number(p.price) * p.totalSales,
      }));

    const funnel = [
      { stage: 'Registered', count: totalRegistrations },
      { stage: 'Attended', count: totalAttendees },
      { stage: 'In Breakout', count: countFor(AttendedTypeEnum.BREAKOUT_ROOM) },
      { stage: 'Converted', count: totalConversions },
    ];

    const conversionRate =
      totalRegistrations > 0
        ? Math.round((totalConversions / totalRegistrations) * 1000) / 10
        : 0;

    // Using attached agents on webinars as an agent-presence signal
    // (avoids a live Vapi call on every dashboard load).
    const webinarWithAgent = await prismaClient.webinar.count({
      where: { presenterId: userId, aiAgentId: { not: null } },
    });

    const formattedRevenue = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(totalRevenue);

    return {
      totalWebinars,
      upcomingWebinars,
      liveWebinars,
      endedWebinars,
      totalProducts,
      totalRegistrations,
      totalAttendees,
      totalConversions,
      conversionRate,
      totalRevenue,
      formattedRevenue,
      agentsCount: webinarWithAgent,
      onboarding: {
        hasWebinar: totalWebinars > 0,
        hasProduct: totalProducts > 0,
        hasAgent: webinarWithAgent > 0,
        stripeConnected: Boolean(auth?.user?.stripeConnectId),
        completedSteps:
          Number(totalWebinars > 0) +
          Number(totalProducts > 0) +
          Number(webinarWithAgent > 0) +
          Number(Boolean(auth?.user?.stripeConnectId)),
        totalSteps: 4,
      },
      revenueSeries,
      funnel,
    };
  } catch (error) {
    console.error('Error building dashboard stats:', error);
    return emptyStats;
  }
};

/**
 * Live stats for a single webinar — polled by the host's revenue ticker.
 */
export const getLiveWebinarStats = async (
  webinarId: string,
): Promise<LiveWebinarStats | null> => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user?.id) return null;

    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: {
        presenterId: true,
        productId: true,
        product: { select: { price: true, currency: true } },
      },
    });
    if (!webinar || webinar.presenterId !== auth.user.id) return null;

    const attendanceAgg = await prismaClient.attendance.groupBy({
      by: ['attendedType'],
      where: { webinarId },
      _count: { attendedType: true },
    });

    const countFor = (type: AttendedTypeEnum) =>
      attendanceAgg.find((a) => a.attendedType === type)?._count
        .attendedType ?? 0;

    const registered = countFor(AttendedTypeEnum.REGISTERED);
    const converted = countFor(AttendedTypeEnum.CONVERTED);
    const price = webinar.product ? Number(webinar.product.price) : 0;
    const revenue = price * converted;

    return {
      registered,
      attended: countFor(AttendedTypeEnum.ATTENDED),
      converted,
      breakoutRoom: countFor(AttendedTypeEnum.BREAKOUT_ROOM),
      conversionRate:
        registered > 0 ? Math.round((converted / registered) * 1000) / 10 : 0,
      revenue,
      currency: webinar.product?.currency ?? 'USD',
    };
  } catch (error) {
    console.error('Error fetching live webinar stats:', error);
    return null;
  }
};

/**
 * Platform-wide aggregates used by the public landing page counters.
 */
export const getPlatformStats = async (): Promise<{
  totalWebinars: number;
  totalRegistrations: number;
  totalAttendees: number;
  totalConversions: number;
  totalRevenue: number;
}> => {
  try {
    const [totalWebinars, attendanceAgg, products] = await Promise.all([
      prismaClient.webinar.count(),
      prismaClient.attendance.groupBy({
        by: ['attendedType'],
        _count: { attendedType: true },
      }),
      prismaClient.product.findMany({
        where: { status: ProductStatusEnum.ACTIVE },
        select: { price: true, totalSales: true },
      }),
    ]);

    const countFor = (type: AttendedTypeEnum) =>
      attendanceAgg.find((a) => a.attendedType === type)?._count
        .attendedType ?? 0;

    const totalRevenue = products.reduce(
      (sum, p) => sum + Number(p.price) * p.totalSales,
      0,
    );

    const totalRegistrations = attendanceAgg.reduce(
      (sum, a) => sum + a._count.attendedType,
      0,
    );

    return {
      totalWebinars,
      totalRegistrations,
      // Everyone who got past "Registered" actually showed up at some point.
      totalAttendees:
        totalRegistrations - countFor(AttendedTypeEnum.REGISTERED),
      totalConversions: countFor(AttendedTypeEnum.CONVERTED),
      totalRevenue: Math.round(totalRevenue),
    };
  } catch (error) {
    console.error('Error fetching platform stats:', error);
    return {
      totalWebinars: 0,
      totalRegistrations: 0,
      totalAttendees: 0,
      totalConversions: 0,
      totalRevenue: 0,
    };
  }
};