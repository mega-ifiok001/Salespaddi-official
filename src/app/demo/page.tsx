import React from 'react';
import type { Metadata } from 'next';
import MarketingShell from '@/components/ReusableComponents/LandingPageComponents/MarketingShell';
import DemoExperience from './DemoExperience';

export const metadata: Metadata = {
  title: 'Live Demo | SalesPaddi',
  description:
    'Try a simulated SalesPaddi webinar: live stage, chat, offer and pipeline, with no signup.',
};

export default function DemoPage() {
  return (
    <MarketingShell>
      <section className="px-4 pt-12 pb-10 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-4">
          See a webinar{' '}
          <span className="bg-gradient-to-r from-[#75a38d] to-[#f97316] bg-clip-text text-transparent">
            convert, live
          </span>
        </h1>
        <p className="text-[#E7E5E4]/60 text-lg max-w-2xl mx-auto">
          A short interactive walkthrough. No signup, no camera, nothing is
          saved.
        </p>
      </section>
      <DemoExperience />
    </MarketingShell>
  );
}
