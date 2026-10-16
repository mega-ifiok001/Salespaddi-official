'use client';

import React, { useEffect, useState } from 'react';
import { getLiveWebinarStats } from '@/actions/dashboard';
import { LiveWebinarStats } from '@/lib/type';
import { TrendingUp, Users, UserCheck, DollarSign } from 'lucide-react';

type Props = {
  webinarId: string;
};

const currencySymbols: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
  INR: '₹',
};

/**
 * Host-only live ticker that polls real attendance/revenue data
 * while the webinar is streaming.
 */
const LiveRevenueTicker = ({ webinarId }: Props) => {
  const [stats, setStats] = useState<LiveWebinarStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        const data = await getLiveWebinarStats(webinarId);
        if (!cancelled) setStats(data);
      } catch (error) {
        console.error('Live ticker poll failed:', error);
      }
    };

    poll();
    const interval = setInterval(poll, 10000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [webinarId]);

  const symbol = currencySymbols[stats?.currency ?? 'USD'] ?? '$';

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
      <div
        className="flex items-center gap-1.5 bg-muted/50 px-3 py-1 rounded-full"
        title="Registered"
      >
        <Users size={14} className="text-charcoal-light" />
        <span className="font-semibold tabular-nums">
          {stats?.registered ?? 0}
        </span>
      </div>
      <div
        className="flex items-center gap-1.5 bg-muted/50 px-3 py-1 rounded-full"
        title="Attended"
      >
        <UserCheck size={14} className="text-sage" />
        <span className="font-semibold tabular-nums">
          {stats?.attended ?? 0}
        </span>
      </div>
      <div
        className="flex items-center gap-1.5 bg-sage/10 border border-sage/20 px-3 py-1 rounded-full"
        title="Revenue closed during this stream"
      >
        <DollarSign size={14} className="text-sage" />
        <span className="font-semibold tabular-nums text-sage">
          {symbol}
          {(stats?.revenue ?? 0).toLocaleString()}
        </span>
        <TrendingUp size={12} className="text-sage" />
      </div>
    </div>
  );
};

export default LiveRevenueTicker;