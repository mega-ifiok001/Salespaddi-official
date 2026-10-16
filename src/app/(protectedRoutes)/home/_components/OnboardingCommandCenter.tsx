// src/app/(protectedRoutes)/home/_components/OnboardingCommandCenter.tsx
import React from 'react';
import Link from 'next/link';
import { CircleCheck, Circle } from 'lucide-react';
import { DashboardStats } from '@/lib/type';

type Props = {
  onboarding: DashboardStats['onboarding'];
};

export default function OnboardingCommandCenter({ onboarding }: Props) {
  const steps = [
    {
      id: 1,
      title: 'Connect Stripe',
      complete: onboarding.stripeConnected,
      link: '/settings',
    },
    {
      id: 2,
      title: 'Create a Webinar',
      complete: onboarding.hasWebinar,
      link: '/webinars',
    },
    {
      id: 3,
      title: 'Create a Product',
      complete: onboarding.hasProduct,
      link: '/products',
    },
    {
      id: 4,
      title: 'Create an AI Agent',
      complete: onboarding.hasAgent,
      link: '/ai-agents',
    },
  ];

  const percent = (step: { complete: boolean }) => (step.complete ? 100 : 0);
  const overall = Math.round(
    (onboarding.completedSteps / Math.max(onboarding.totalSteps, 1)) * 100,
  );

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="text-[10px] md:text-xs font-semibold uppercase tracking-widest text-charcoal-light">
          Getting started · {overall}% complete
        </p>
        <h1 className="text-xl sm:text-2xl md:text-4xl lg:text-4xl font-bold tracking-tight leading-[1.1] mt-2 text-white">
          Welcome to your command center. Complete the milestones below to start
          closing with <span className="text-sage mt-1">SalesPaddi</span>.
        </h1>
        <p className="text-sm md:text-base text-charcoal-light max-w-2xl mt-3 md:mt-4">
          {onboarding.completedSteps === onboarding.totalSteps
            ? 'All set — you are ready to go live and sell with AI agents.'
            : 'Click any incomplete step to finish setting up your workspace.'}
        </p>
      </div>

      {/* Checklist */}
      <div className="space-y-4 md:space-y-6 max-w-sm">
        {steps.map((step) => {
          const p = percent(step);
          const row = (
            <div
              className={`px-2 py-1 rounded-xl flex items-center justify-between gap-4 transition-colors ${
                step.complete ? 'bg-sage/10' : 'bg-charcoal-lighter hover:bg-charcoal-lighter/70'
              }`}
            >
              <div className="flex items-center mr-2">
                {step.complete ? (
                  <CircleCheck size={20} className="text-sage" />
                ) : (
                  <Circle size={20} className="text-charcoal-light" />
                )}
                <span
                  className={`text-sm ml-2 font-semibold uppercase tracking-wider ${
                    step.complete ? 'text-sage' : 'text-charcoal-light'
                  }`}
                >
                  {step.title}
                </span>
              </div>
              <p
                className={`text-xs font-semibold ${
                  step.complete ? 'text-sage' : 'text-charcoal-light'
                }`}
              >
                {p}%
              </p>
            </div>
          );

          return (
            <div key={step.id} className="relative">
              {step.complete ? (
                row
              ) : (
                <Link href={step.link} className="block">
                  {row}
                </Link>
              )}
              {/* ProgressBar */}
              <div className="absolute left-0 right-0 -bottom-1 h-1.5 bg-charcoal-lighter rounded-full overflow-hidden">
                <div
                  className="h-full bg-sage rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${p}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}