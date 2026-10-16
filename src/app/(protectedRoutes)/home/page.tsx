// src/app/(protectedRoutes)/home/page.tsx
import React from 'react';
import { getDashboardStats } from '@/actions/dashboard';
import { getAllAssistants } from '@/actions/vapi';
import OnboardingCommandCenter from './_components/OnboardingCommandCenter';
import QuickActions from './_components/QuickActions';
import AiAgentOptimization from './_components/AiAgentOptimization';
import FollowUpCommCenter from './_components/FollowUpCommCenter';
import OperationalMetrics from './_components/OperationalMetrics';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [stats, agentsResult] = await Promise.all([
    getDashboardStats(),
    getAllAssistants(),
  ]);

  const agentsCount = agentsResult?.data?.length ?? 0;

  return (
    <div className="w-full min-h-screen bg-background sm:p-6 lg:p- text-white selection:bg-sage-light">
      {/* 1. TOP RESPONSIVE LAYER: Command Center & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 md:gap-8 lg:gap-10">
        {/* Onboarding COMMAND CENTER */}
        <div className="col-span-1 md:col-span-2 lg:col-span-3">
          <OnboardingCommandCenter onboarding={stats.onboarding} />
        </div>

        {/* Quick Actions */}
        <div className="col-span-1 md:col-span-1 lg:col-span-2">
          <QuickActions
            productCount={stats.totalProducts}
            webinarCount={stats.totalWebinars}
          />
        </div>
      </div>

      {/* 2. DEEP DIVE SECTION */}
      <div className="mt-8 md:mt-10 lg:mt-12">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-6 md:mb-8">
          DEEP DIVE
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6 md:gap-8 lg:gap-10 items-stretch">
          <AiAgentOptimization
            agentsCount={agentsCount}
            funnel={stats.funnel}
            conversionRate={stats.conversionRate}
          />
          <FollowUpCommCenter stats={stats} />
          <OperationalMetrics stats={stats} revenueSeries={stats.revenueSeries} />
        </div>
      </div>
    </div>
  );
}