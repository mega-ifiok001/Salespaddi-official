import React from 'react';
import { Check } from 'lucide-react';
import { integrations, useCases } from '@/lib/landingContent';

const UseCases = () => {
  return (
    <section id="use-cases" className="py-24 px-4 bg-[#14211B]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Built for people who sell with{' '}
            <span className="bg-gradient-to-r from-[#75a38d] to-[#f97316] bg-clip-text text-transparent">
              webinars
            </span>
          </h2>
          <p className="text-[#E7E5E4]/50 text-lg max-w-2xl mx-auto">
            Example workflows showing how different teams use SalesPaddi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {useCases.map((useCase) => (
            <article
              key={useCase.title}
              className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex flex-col gap-4"
            >
              <div>
                <h3 className="text-white font-bold text-lg">
                  {useCase.title}
                </h3>
                <p className="text-[#75a38d] text-xs uppercase tracking-wider font-semibold mt-1">
                  {useCase.audience}
                </p>
              </div>
              <p className="text-[#E7E5E4]/60 text-sm leading-relaxed">
                {useCase.problem}
              </p>
              <ul className="space-y-2 mt-auto">
                {useCase.how.map((step) => (
                  <li
                    key={step}
                    className="flex gap-2 text-sm text-[#E7E5E4]/70"
                  >
                    <Check
                      size={16}
                      className="text-[#f97316] mt-0.5 shrink-0"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-xs uppercase tracking-widest text-[#E7E5E4]/40 mb-6">
            Built on trusted infrastructure
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {integrations.map((integration) => (
              <div
                key={integration.name}
                className="px-6 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-center"
              >
                <div className="text-white font-semibold">
                  {integration.name}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-[#E7E5E4]/40">
                  {integration.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default UseCases;
