'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, RotateCcw, Users, Video, ShoppingCart } from 'lucide-react';
import DemoSidePanel from './DemoSidePanel';
import { DEMO_LENGTH, OFFER_AT, SCRIPT, funnelAt } from './demoData';

const DemoExperience = () => {
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const [bought, setBought] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setT((prev) => Math.min(prev + 1, DEMO_LENGTH));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const finished = t >= DEMO_LENGTH;
  // Stop the clock once the script has finished.
  useEffect(() => {
    if (finished) setRunning(false);
  }, [finished]);

  const reset = () => {
    setRunning(false);
    setT(0);
    setBought(false);
  };

  const offerVisible = t >= OFFER_AT;
  const funnel = funnelAt(t, bought);
  const chat = SCRIPT.filter((line) => line.at <= t);

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">
      <div className="mb-4 rounded-xl border border-[#f97316]/40 bg-[#f97316]/10 px-4 py-2 text-xs text-[#f97316]">
        Simulated demo. All names, numbers and messages below are scripted
        examples, not real data.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="relative aspect-video rounded-2xl border border-white/10 bg-black/40 flex items-center justify-center overflow-hidden">
            <div className="absolute top-3 left-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  running ? 'bg-red-500 animate-pulse' : 'bg-white/30'
                }`}
              />
              {running ? 'Live' : finished ? 'Ended' : 'Ready'}
            </div>
            <div className="absolute top-3 right-3 flex items-center gap-1 text-xs text-[#E7E5E4]/60">
              <Users size={14} />
              {funnel.attended} watching
            </div>

            {!running && !finished && t === 0 ? (
              <button
                onClick={() => setRunning(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f97316] hover:bg-[#D95D08] font-semibold transition-colors"
              >
                <Play size={18} /> Start demo webinar
              </button>
            ) : (
              <div className="text-center px-6">
                <Video className="mx-auto mb-3 text-[#75a38d]" size={40} />
                <p className="text-lg font-semibold">
                  {finished
                    ? 'Webinar ended'
                    : 'How to turn webinars into revenue'}
                </p>
                <p className="text-xs text-[#E7E5E4]/50 mt-1">
                  {t}s / {DEMO_LENGTH}s
                </p>
              </div>
            )}

            {offerVisible && !finished && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-xl bg-[#14211B]/95 border border-[#75a38d]/40 px-4 py-3">
                <span className="text-sm">Limited-time offer</span>
                <button
                  onClick={() => setBought(true)}
                  disabled={bought}
                  className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg bg-[#f97316] hover:bg-[#D95D08] disabled:opacity-60 transition-colors"
                >
                  <ShoppingCart size={14} />
                  {bought ? 'Added (demo)' : 'Buy now'}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {running && (
              <button
                onClick={() => setRunning(false)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm"
              >
                Pause
              </button>
            )}
            {!running && !finished && t > 0 && (
              <button
                onClick={() => setRunning(true)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm"
              >
                Resume
              </button>
            )}
            <button
              onClick={reset}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm"
            >
              <RotateCcw size={14} /> Restart
            </button>
          </div>

          {finished && (
            <div className="rounded-2xl border border-[#75a38d]/40 bg-[#75a38d]/10 p-6 text-center">
              <p className="font-semibold mb-1">That is the whole flow.</p>
              <p className="text-sm text-[#E7E5E4]/70 mb-4">
                Host live, watch the pipeline move, follow up automatically.
              </p>
              <Link
                href="/sign-up"
                className="inline-block px-6 py-3 rounded-xl bg-[#f97316] hover:bg-[#D95D08] font-semibold transition-colors"
              >
                Create your own webinar
              </Link>
            </div>
          )}
        </div>

        <DemoSidePanel funnel={funnel} chat={chat} />
      </div>
    </div>
  );
};

export default DemoExperience;
