import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import MarketingShell from '@/components/ReusableComponents/LandingPageComponents/MarketingShell';
import FaqSection from '@/components/ReusableComponents/LandingPageComponents/FaqSection';
import { comparisonRows, pricingTiers } from '@/lib/pricingContent';

export const metadata: Metadata = {
  title: 'Pricing | SalesPaddi',
  description:
    'Simple pricing for hosting webinars, tracking leads and automating follow-ups with SalesPaddi.',
};

const Cell = ({ value }: { value: boolean | string }) => {
  if (typeof value === 'string') {
    return <span className="text-sm text-[#E7E5E4]/80">{value}</span>;
  }
  return value ? (
    <Check className="mx-auto text-[#75a38d]" size={18} aria-label="Included" />
  ) : (
    <Minus
      className="mx-auto text-[#E7E5E4]/30"
      size={18}
      aria-label="Not included"
    />
  );
};

export default function PricingPage() {
  return (
    <MarketingShell>
      <section className="px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Simple,{' '}
              <span className="bg-gradient-to-r from-[#75a38d] to-[#f97316] bg-clip-text text-transparent">
                transparent
              </span>{' '}
              pricing
            </h1>
            <p className="text-[#E7E5E4]/60 text-lg max-w-2xl mx-auto">
              Start free, upgrade when your webinars start paying for
              themselves.
            </p>
            <p className="text-xs text-[#E7E5E4]/40 mt-3">
              Plan names and prices shown are illustrative and subject to
              change.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {pricingTiers.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-2xl p-8 flex flex-col border ${
                  tier.featured
                    ? 'border-[#f97316]/60 bg-white/[0.06]'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                {tier.featured && (
                  <span className="self-start mb-4 text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full bg-[#f97316] text-white">
                    Most popular
                  </span>
                )}
                <h2 className="text-xl font-bold">{tier.name}</h2>
                <p className="text-sm text-[#E7E5E4]/60 mt-1 mb-6">
                  {tier.description}
                </p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">{tier.price}</span>
                  <span className="text-[#E7E5E4]/50">{tier.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2 text-sm text-[#E7E5E4]/80"
                    >
                      <Check
                        size={16}
                        className="text-[#75a38d] mt-0.5 shrink-0"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.href}
                  className={`mt-auto text-center font-semibold rounded-xl px-6 py-3 transition-colors ${
                    tier.featured
                      ? 'bg-[#f97316] hover:bg-[#D95D08] text-white'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
            Compare plans
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-left">
              <thead className="bg-white/[0.04]">
                <tr>
                  <th className="p-4 text-sm font-semibold">Feature</th>
                  {pricingTiers.map((tier) => (
                    <th
                      key={tier.id}
                      className="p-4 text-sm font-semibold text-center"
                    >
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="border-t border-white/10">
                    <td className="p-4 text-sm text-[#E7E5E4]/80">
                      {row.feature}
                    </td>
                    {pricingTiers.map((tier) => (
                      <td key={tier.id} className="p-4 text-center">
                        <Cell value={row.values[tier.id]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <FaqSection />
    </MarketingShell>
  );
}
