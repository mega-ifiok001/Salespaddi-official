// src/app/(protectedRoutes)/home/_components/FollowUpCommCenter.tsx
'use client';
import React from 'react';
import { Mail, MessageSquare } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DashboardStats } from '@/lib/type';
import { ViewDetailsLink } from '../../../../components/ViewDetailsLink/page';

type Props = {
  stats: DashboardStats;
};

export default function FollowUpCommCenter({ stats }: Props) {
  // Real conversion trend derived from the funnel stages
  const funnelData = stats.funnel.map((f, i) => ({
    day: f.stage,
    Count: f.count,
    index: i,
  }));

  const statsRow = [
    { key: 'Registered Leads', value: stats.totalRegistrations },
    { key: 'Attended', value: stats.totalAttendees },
    { key: 'Converted', value: stats.totalConversions, color: 'text-sage' },
    { key: 'Conversion Rate', value: `${stats.conversionRate}%`, color: 'text-orange' },
  ];

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 md:gap-8 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm shadow-sm h-full xl:col-span-1">
      {/* Header */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-charcoal-light mb-4">
          FOLLOW-UP PIPELINE
        </h3>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <p className="text-charcoal-light">Channels:</p>
          <div className="flex items-center gap-2">
            <MessageSquare size={16} className="text-orange" />
            <Mail size={16} className="text-sage" />
          </div>
          <p className="text-sage font-semibold uppercase tracking-widest text-[10px]">
            Email follow-ups enabled
          </p>
          <div className="relative flex h-2 w-2">
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-sage opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-sage" />
          </div>
        </div>
      </div>

      {/* Real funnel snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statsRow.map((item) => (
          <div
            key={item.key}
            className="rounded-xl bg-background/50 border border-charcoal-lighter p-3 text-center"
          >
            <p className="text-[10px] uppercase tracking-wider text-charcoal-light mb-1">
              {item.key}
            </p>
            <p
              className={`text-xl font-bold tabular-nums text-white ${
                item.color || ''
              }`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Conversion funnel chart */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h4 className="text-[10px] font-semibold uppercase tracking-wider text-charcoal-light">
            Funnel Performance
          </h4>
        </div>
        <div className="h-40 w-full rounded-xl p-2 bg-background/50 border border-charcoal-lighter">
          {stats.totalRegistrations === 0 ? (
            <div className="h-full flex items-center justify-center px-4 text-center">
              <p className="text-xs text-charcoal-light">
                Your funnel fills in as people register and attend your webinars.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={funnelData}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid stroke="rgba(231, 229, 228, 0.04)" horizontal={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} stroke="rgba(231, 229, 228, 0.4)" fontSize={9} />
                <YAxis axisLine={false} tickLine={false} stroke="rgba(231, 229, 228, 0.4)" fontSize={9} />
                <Tooltip
                  contentStyle={{ background: '#14211B', border: '1px solid rgba(231, 229, 228, 0.1)', borderRadius: '8px' }}
                  labelStyle={{ color: 'rgba(231, 229, 228, 0.4)', fontSize: '10px' }}
                  itemStyle={{ color: 'white', fontSize: '11px' }}
                />
                <Line type="monotone" dataKey="Count" stroke="#75a38d" strokeWidth={1.5} dot={{ fill: '#75a38d', r: 1.5 }} activeDot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="border-t border-charcoal-lighter pt-4 mt-auto">
        <ViewDetailsLink link="/webinars" label="Open Pipeline" />
      </div>
    </div>
  );
}
