import React from 'react';
import { Quote } from 'lucide-react';
import { testimonials } from '@/lib/landingContent';

/**
 * Renders only real testimonials from landingContent.ts.
 * With none configured it renders nothing (no fabricated social proof).
 */
const Testimonials = () => {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="py-24 px-4 bg-[#14211B]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-bold text-white text-center mb-14">
          What hosts say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <figure
              key={`${t.name}-${t.quote.slice(0, 12)}`}
              className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex flex-col gap-4"
            >
              <Quote className="text-[#f97316]" size={20} />
              <blockquote className="text-[#E7E5E4]/70 text-sm leading-relaxed">
                {t.quote}
              </blockquote>
              <figcaption className="mt-auto text-xs text-[#E7E5E4]/50">
                <span className="font-semibold text-white">{t.name}</span>
                {', '}
                {t.role}
                {t.company ? `, ${t.company}` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
