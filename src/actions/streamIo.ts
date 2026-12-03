'use server';

import { getStreamClient } from '@/lib/stream/streamClient';
import { UserRequest } from '@stream-io/node-sdk';
import { prismaClient } from '@/lib/prismaClient';
import { getAuthenticatedAppUser } from '@/lib/serverAuth';
import { getRegisteredAttendeeId } from '@/lib/attendeeSession';

const STREAM_TOKEN_TTL_SECONDS = 60 * 60;

export const getStreamIoToken = async (
  webinarId: string,
) => {
  const attendeeId = await getRegisteredAttendeeId(webinarId);
  if (!attendeeId) {
    throw new Error('Attendee registration session is required.');
  }
  const attendance = await prismaClient.attendance.findUnique({
    where: { attendeeId_webinarId: { attendeeId, webinarId } },
    include: {
      user: { select: { id: true, name: true } },
      webinar: { select: { webinarStatus: true } },
    },
  });

  if (!attendance || attendance.webinar.webinarStatus !== 'LIVE') {
    throw new Error('Register for this live webinar before joining.');
  }

  const newUser: UserRequest = {
    id: attendance.user.id,
    role: 'user',
    name: attendance.user.name,
    image: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(attendance.user.name)}`,
  };
  await getStreamClient.upsertUsers([newUser]);

  const token = getStreamClient.generateUserToken({
    user_id: attendance.user.id,
    validity_in_seconds: STREAM_TOKEN_TTL_SECONDS,
  });
  return {
    token,
    user: { id: attendance.user.id, name: attendance.user.name },
  };
};

export const getTokenForHost = async (webinarId: string) => {
  const user = await getAuthenticatedAppUser();
  if (!user) throw new Error('You must be signed in to host this webinar.');

  const webinar = await prismaClient.webinar.findUnique({
    where: { id: webinarId },
    select: {
      id: true,
      presenterId: true,
      webinarStatus: true,
      presenter: { select: { name: true, profileImage: true } },
    },
  });
  if (!webinar || webinar.presenterId !== user.id) {
    throw new Error('Only the webinar host can join as host.');
  }
  if (!['WAITING_ROOM', 'LIVE'].includes(webinar.webinarStatus)) {
    throw new Error('The webinar is not ready to be hosted.');
  }

  const streamUser: UserRequest = {
    id: user.id,
    role: 'user',
    name: webinar.presenter.name,
    image: webinar.presenter.profileImage,
  };
  await getStreamClient.upsertUsers([streamUser]);

  return getStreamClient.generateUserToken({
    user_id: user.id,
    validity_in_seconds: STREAM_TOKEN_TTL_SECONDS,
  });
};

export const createAndStartStream = async (webinarId: string) => {
  const user = await getAuthenticatedAppUser();
  if (!user) throw new Error('You must be signed in to start a webinar.');

  const webinar = await prismaClient.webinar.findUnique({
    where: { id: webinarId },
    select: { id: true, presenterId: true, webinarStatus: true },
  });
  if (!webinar || webinar.presenterId !== user.id) {
    throw new Error('Only the webinar host can start this webinar.');
  }
  if (webinar.webinarStatus !== 'WAITING_ROOM') {
    throw new Error('Move the webinar to its waiting room before starting.');
  }

  const alreadyLive = await prismaClient.webinar.findFirst({
    where: {
      presenterId: user.id,
      webinarStatus: 'LIVE',
      id: { not: webinarId },
    },
    select: { id: true },
  });
  if (alreadyLive) throw new Error('You already have a live stream running');

  const call = getStreamClient.video.call('livestream', webinar.id);
  await call.getOrCreate({
    data: {
      created_by_id: user.id,
      members: [{ user_id: user.id, role: 'host' }],
      settings_override: {
        recording: {
          mode: 'available',
          audio_only: false,
          quality: '720p',
        },
      },
    },
  });
  // Stream's livestream call type makes recording available but does not
  // automatically start it. Request a composite recording as the webinar
  // goes live so Stream produces a ready-to-play video for the replay page.
  await call.goLive({ start_recording: true });

  return { success: true, callId: webinar.id };
};
