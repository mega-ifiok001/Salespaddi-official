// src/app/(protectedRoutes)/home/_components/AiAgentOptimization.tsx
'use client';
import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ViewDetailsLink } from '../../../../components/ViewDetailsLink/page';

type Props = {
  agentsCount: number;
  funnel: { stage: string; count: number }[];
  conversionRate: number;
};

export default function AiAgentOptimization({
  agentsCount,
  funnel,
  conversionRate,
}: Props) {
  // Funnel stages visualized as a radial performance profile.
  // Normalize each stage against registrations so the shape is comparable.
  const base = Math.max(...funnel.map((f) => f.count), 1);
  const radarData = funnel.map((f) => ({
    subject: f.stage,
    value: Math.round((f.count / base) * 100),
    fullMark: 100,
  }));

  const hasData = funnel.some((f) => f.count > 0);

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 md:gap-8 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm shadow-sm h-full xl:col-span-1">
      {/* 1. Header */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-charcoal-light">
            AI AGENT PERFORMANCE
          </h3>
          <p className="text-xs text-charcoal-light mt-1 max-w-sm">
            How your leads move through the funnel your AI agents help close.
          </p>
        </div>
      </div>

      {/* 2. Radar Chart */}
      <div className="relative flex-grow flex items-center justify-center p-2 rounded-xl bg-background/50 border border-charcoal-lighter max-w-full">
        <div className="h-60 sm:h-72 w-full">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="rgba(117, 163, 141, 0.08)" gridType="polygon" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: 'rgba(231, 229, 228, 0.4)', fontSize: 10, fontWeight: 500 }}
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(231, 229, 228, 0.1)' }}
                />
                <Radar
                  name="Leads"
                  dataKey="value"
                  stroke="#75a38d"
                  fill="#75a38d"
                  fillOpacity={0.15}
                  strokeWidth={1.5}
                  dot={{ fill: '#75a38d', r: 2.5 }}
                  activeDot={{ r: 4 }}
                />
                <Tooltip
                  contentStyle={{ background: '#14211B', border: '1px solid rgba(231, 229, 228, 0.1)', borderRadius: '8px' }}
                  labelStyle={{ color: 'rgba(231, 229, 228, 0.4)', fontSize: '10px' }}
                  itemStyle={{ color: 'white', fontSize: '11px' }}
                  formatter={(value) => [`${value}% of top stage`]}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center text-center px-6">
              <p className="text-sm text-charcoal-light">
                Attach an AI agent to a webinar and run it — your funnel
                performance shows up here in real time.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Performance Metric */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between text-charcoal-light">
          <p className="text-xs font-semibold">AI Agents Created</p>
          <p className="text-sm font-medium tracking-tight text-white/90">
            Conversion Rate:{' '}
            <span className="font-semibold text-sage">{conversionRate}%</span>
          </p>
        </div>
        <div className="text-3xl font-bold tracking-tight text-white flex items-center gap-1.5">
          <span className="tabular-nums">{agentsCount}</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-sage">
            agents
          </span>
        </div>
      </div>

      <div className="border-t border-charcoal-lighter pt-4 mt-auto">
        <ViewDetailsLink link="/ai-agents" label="Manage Agents" />
      </div>
    </div>
  );
}