'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

type Props = {
  /** Current number of CONVERTED attendees, as rendered by the server. */
  conversions: number;
  intervalMs?: number;
};

/**
 * Keeps the pipeline fresh without a manual reload: re-fetches the server
 * data on an interval (only while the tab is visible) and celebrates with a
 * toast whenever the conversion count goes up.
 */
const PipelineAutoRefresh = ({ conversions, intervalMs = 15000 }: Props) => {
  const router = useRouter();
  const previous = useRef(conversions);

  useEffect(() => {
    if (conversions > previous.current) {
      const gained = conversions - previous.current;
      toast.success(
        gained === 1
          ? '🎉 New conversion! Someone just bought.'
          : `🎉 ${gained} new conversions!`,
      );
    }
    previous.current = conversions;
  }, [conversions]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, intervalMs);
    return () => clearInterval(interval);
  }, [router, intervalMs]);

  return null;
};

export default PipelineAutoRefresh;
