'use server';

import { getStreamClient } from '@/lib/stream/streamClient';
import { prismaClient } from '@/lib/prismaClient';
import { onAuthenticateUser } from './auth';
import { StreamCallRecording } from '@/lib/type';
import { createNotification } from '@/lib/notifications';

/**
 * Fetch the latest Stream recording for a webinar and persist its URL on the
 * webinar record so it can be replayed later.
 *
 * Called after the host ends a stream (or manually from the webinars page for
 * ended webinars whose recording is still missing).
 */
export const saveWebinarRecording = async (webinarId: string) => {
  try {
    const auth = await onAuthenticateUser();
    if (!auth?.user?.id) {
      return { success: false, status: 401, message: 'Unauthorized' };
    }

    const webinar = await prismaClient.webinar.findUnique({
      where: { id: webinarId },
      select: { presenterId: true, recordingUrl: true },
    });

    if (!webinar) {
      return { success: false, status: 404, message: 'Webinar not found' };
    }
    if (webinar.presenterId !== auth.user.id) {
      return {
        success: false,
        status: 403,
        message: 'You can only fetch recordings for your own webinars',
      };
    }
    if (webinar.recordingUrl) {
      return {
        success: true,
        status: 200,
        message: 'Recording already saved',
        recordingUrl: webinar.recordingUrl,
      };
    }

    const call = getStreamClient.video.call('livestream', webinarId);
    const response = await call.listRecordings();

    const recordings = (response?.recordings ?? []) as unknown as StreamCallRecording[];
    if (recordings.length === 0) {
      return {
        success: true,
        status: 200,
        message: 'Recording not ready yet',
        recordingUrl: null,
      };
    }

    // Use the most recent recording session
    const latest = recordings.reduce((a, b) =>
      new Date(b.start_time) > new Date(a.start_time) ? b : a,
    );

    const updated = await prismaClient.webinar.update({
      where: { id: webinarId },
      data: { recordingUrl: latest.url },
      select: { recordingUrl: true, title: true },
    });

    await createNotification({
      userId: auth.user.id,
      type: 'RECORDING_READY',
      title: 'Replay is ready',
      message: `The recording for "${updated.title}" has been saved.`,
      link: '/webinars',
    });

    return {
      success: true,
      status: 200,
      message: 'Recording saved',
      recordingUrl: updated.recordingUrl,
    };
  } catch (error: unknown) {
    console.error('Error saving webinar recording:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to fetch recording',
    };
  }
};
