// src/app/(protectedRoutes)/home/_components/OperationalMetrics.tsx
'use client';
import React from 'react';
import {
  BarChart,
  Bar,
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
  revenueSeries: { name: string; revenue: number }[];
};

export default function OperationalMetrics({ stats, revenueSeries }: Props) {
  const isEmpty = revenueSeries.length === 0;

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 md:gap-8 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm shadow-sm h-full xl:col-span-1">
      {/* 1. Header */}
      <h3 className="text-sm font-semibold uppercase tracking-wider text-charcoal-light">
        OPERATIONAL METRICS
      </h3>

      {/* 2. Real Revenue + Activity Info */}
      <div className="flex flex-col md:flex-row gap-6 md:items-start md:justify-between border-b border-charcoal-lighter pb-6 mb-2">
        <div className="space-y-1">
          <p className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-charcoal-light">
            Webinar Activity
          </p>
          <p className="text-[11px] font-medium text-white/90">
            {stats.liveWebinars > 0 ? (
              <span className="text-sage">
                {stats.liveWebinars} live now
              </span>
            ) : (
              <span className="text-charcoal-light">No live webinars</span>
            )}
            <span className="text-charcoal-light">
              {' '}
              · {stats.upcomingWebinars} upcoming · {stats.endedWebinars} ended
            </span>
          </p>
          <p className="text-[11px] font-medium text-orange/90">
            {stats.totalConversions} conversions · {stats.conversionRate}% rate
          </p>
        </div>

        <div className="space-y-1 text-left md:text-right">
          <p className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-charcoal-light">
            Total Revenue:
          </p>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-white tabular-nums">
            {stats.formattedRevenue}
          </p>
        </div>
      </div>

      {/* 3. Bar Chart — Revenue by product */}
      <div className="h-56 w-full rounded-xl p-2 bg-background/50 border border-charcoal-lighter">
        {isEmpty ? (
          <div className="h-full w-full flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm text-charcoal-light">
              Revenue by product appears here once your products start selling.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={revenueSeries}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(231, 229, 228, 0.04)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} stroke="rgba(231, 229, 228, 0.4)" fontSize={9} />
              <YAxis axisLine={false} tickLine={false} stroke="rgba(231, 229, 228, 0.4)" fontSize={9} />
              <Tooltip
                contentStyle={{ background: '#14211B', border: '1px solid rgba(231, 229, 228, 0.1)', borderRadius: '8px' }}
                labelStyle={{ color: 'rgba(231, 229, 228, 0.4)', fontSize: '10px' }}
                itemStyle={{ color: 'white', fontSize: '11px' }}
                cursor={{ fill: 'rgba(231, 229, 228, 0.04)' }}
              />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]} fill="#75a38d" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="border-t border-charcoal-lighter pt-4 mt-auto">
        <ViewDetailsLink link="/webinars" label="View Webinars" />
      </div>
    </div>
  );
}