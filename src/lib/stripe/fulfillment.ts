import Stripe from 'stripe';
import { AttendedTypeEnum, Prisma } from '@prisma/client';
import { prismaClient } from '@/lib/prismaClient';
import { createNotification } from '@/actions/notifications';

export type FulfillResult = {
  ok: boolean;
  /** true only the first time this attendee converts for this webinar */
  converted: boolean;
  reason?: string;
};

/**
 * Turns a PAID Checkout Session into a conversion. Idempotent: it is called
 * from both the webhook and the success-page verification, and Stripe may
 * redeliver events, so the conversion + sales increment happens only on the
 * transition into CONVERTED.
 *
 * Known limitation: the pipeline holds one row per attendee per webinar, so a
 * repeat purchase by the same attendee of the same webinar is not counted
 * again in Product.totalSales.
 */
export const fulfillCheckoutSession = async (
  session: Stripe.Checkout.Session,
  connectedAccountId?: string | null,
): Promise<FulfillResult> => {
  if (session.payment_status !== 'paid') {
    return { ok: false, converted: false, reason: 'not_paid' };
  }

  const { attendeeId, webinarId, productId } = session.metadata ?? {};
  if (!attendeeId || !webinarId || !productId) {
    return { ok: false, converted: false, reason: 'missing_metadata' };
  }

  const [webinar, product, attendee] = await Promise.all([
    prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: {
        title: true,
        presenterId: true,
        presenter: { select: { stripeConnectId: true } },
      },
    }),
    prismaClient.product.findUnique({
      where: { id: productId },
      select: { name: true, ownerId: true },
    }),
    prismaClient.attendee.findUnique({
      where: { id: attendeeId },
      select: { name: true },
    }),
  ]);

  if (!webinar || !product || !attendee) {
    return { ok: false, converted: false, reason: 'not_found' };
  }
  if (product.ownerId !== webinar.presenterId) {
    return { ok: false, converted: false, reason: 'product_mismatch' };
  }
  // The payment must have happened on the host's own connected account.
  if (
    !connectedAccountId ||
    connectedAccountId !== webinar.presenter.stripeConnectId
  ) {
    return { ok: false, converted: false, reason: 'account_mismatch' };
  }

  let converted = false;
  try {
    converted = await prismaClient.$transaction(async (tx) => {
      const moved = await tx.attendance.updateMany({
        where: {
          attendeeId,
          webinarId,
          attendedType: { not: AttendedTypeEnum.CONVERTED },
        },
        data: {
          attendedType: AttendedTypeEnum.CONVERTED,
          updatedAt: new Date(),
        },
      });

      let isNew = moved.count === 1;
      if (!isNew) {
        const existing = await tx.attendance.findUnique({
          where: { attendeeId_webinarId: { attendeeId, webinarId } },
          select: { id: true },
        });
        if (!existing) {
          await tx.attendance.create({
            data: {
              attendeeId,
              webinarId,
              attendedType: AttendedTypeEnum.CONVERTED,
            },
          });
          isNew = true;
        }
      }

      if (isNew) {
        await tx.product.update({
          where: { id: productId },
          data: { totalSales: { increment: 1 }, updatedAt: new Date() },
        });
      }
      return isNew;
    });
  } catch (error: unknown) {
    // A concurrent delivery created the row first: already fulfilled.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return { ok: true, converted: false };
    }
    throw error;
  }

  if (converted) {
    await createNotification({
      userId: webinar.presenterId,
      type: 'CONVERSION',
      title: 'New paid conversion',
      message: `${attendee.name} paid for "${product.name}" from "${webinar.title}".`,
      link: `/webinars/${webinarId}/pipeline`,
    });
  }

  return { ok: true, converted };
};
