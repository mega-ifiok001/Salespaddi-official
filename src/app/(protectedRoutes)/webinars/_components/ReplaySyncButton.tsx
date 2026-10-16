'use client';

import React, { useState } from 'react';
import { saveWebinarRecording } from '@/actions/recording';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

type Props = {
  webinarId: string;
};

/**
 * Lets the host manually pull the Stream recording for an ended webinar
 * (useful when the automatic save right after ending the stream raced
 * the recording processing).
 */
const ReplaySyncButton = ({ webinarId }: Props) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSync = async () => {
    setLoading(true);
    try {
      const res = await saveWebinarRecording(webinarId);
      if (!res.success) {
        throw new Error(res.message);
      }
      if (res.recordingUrl) {
        toast.success('Recording synced — replay is ready');
        router.refresh();
      } else {
        toast.info('Recording not ready yet. Try again in a minute.');
      }
    } catch (error: unknown) {
      console.error('Recording sync failed:', error);
      toast.error('Failed to sync recording');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleSync}
      disabled={loading}
      className="gap-2"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <RefreshCcw className="w-4 h-4" />
      )}
      Sync Recording
    </Button>
  );
};

export default ReplaySyncButton;