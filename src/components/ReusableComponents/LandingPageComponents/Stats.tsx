'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, BarChart3, Users, UserCheck, Trophy } from 'lucide-react';
import { getPlatformStats } from '@/actions/dashboard';

type PlatformStats = Awaited<ReturnType<typeof getPlatformStats>>;

const items: {
  key:
    | 'totalWebinars'
    | 'totalRegistrations'
    | 'totalAttendees'
    | 'totalConversions';
  label: string;
  icon: React.ElementType;
}[] = [
  { key: 'totalWebinars', label: 'Webinars Created', icon: BarChart3 },
  { key: 'totalRegistrations', label: 'Registrations', icon: Users },
  { key: 'totalAttendees', label: 'Attendees', icon: UserCheck },
  { key: 'totalConversions', label: 'Conversions', icon: Trophy },
];

const DURATION_MS = 1500;

const Stats = () => {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [display, setDisplay] = useState<number[]>(items.map(() => 0));
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  // Real numbers straight from the database.
  useEffect(() => {
    let cancelled = false;
    getPlatformStats().then((result) => {
      if (!cancelled) setStats(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setVisible(true);
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Count up once the section is visible and the data has arrived.
  useEffect(() => {
    if (!visible || !stats) return;
    const targets = items.map((item) => stats[item.key]);
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / DURATION_MS, 1);
      setDisplay(targets.map((target) => Math.round(target * progress)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, stats]);

  return (
    <section
      id="stats"
      ref={sectionRef}
      className="relative py-24 md:py-32 px-4 overflow-hidden bg-[#14211B]"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#75a38d]/8 blur-[200px] rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#75a38d]/10 border border-[#75a38d]/20 text-[#f97316] text-xs font-bold tracking-wider uppercase mb-6">
            <Sparkles size={14} />
            <span>Live platform numbers</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Real activity on{' '}
            <span className="bg-gradient-to-r from-[#75a38d] to-[#f97316] bg-clip-text text-transparent">
              SalesPaddi
            </span>
          </h2>
          <p className="text-[#E7E5E4]/50 text-lg max-w-2xl mx-auto">
            These figures are pulled live from our database, not estimates.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="bg-[#14211B]/80 backdrop-blur-xl rounded-2xl p-8 text-center border border-white/10 group hover:border-[#75a38d]/30 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-[#75a38d]/10 border border-[#75a38d]/20 flex items-center justify-center mx-auto mb-4">
                <item.icon className="text-[#75a38d]" size={20} />
              </div>
              <div className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-[#75a38d] to-[#f97316] bg-clip-text text-transparent mb-1">
                {display[i].toLocaleString()}
              </div>
              <div className="text-[#E7E5E4]/40 text-xs font-bold tracking-wider uppercase">
                {item.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
