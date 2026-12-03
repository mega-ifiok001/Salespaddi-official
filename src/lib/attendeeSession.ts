import { createHash } from 'crypto';
import { cookies } from 'next/headers';

const cookieNameForWebinar = (webinarId: string) =>
  `salespaddi_attendee_${createHash('sha256').update(webinarId).digest('hex').slice(0, 20)}`;

export const getRegisteredAttendeeId = async (webinarId: string) => {
  const cookieStore = await cookies();
  return cookieStore.get(cookieNameForWebinar(webinarId))?.value ?? null;
};

export const hasAttendeeSession = async (
  webinarId: string,
  attendeeId: string,
) => (await getRegisteredAttendeeId(webinarId)) === attendeeId;

export const setAttendeeSession = async (
  webinarId: string,
  attendeeId: string,
) => {
  const cookieStore = await cookies();
  cookieStore.set(cookieNameForWebinar(webinarId), attendeeId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
};
