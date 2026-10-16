import React from 'react';
import { ChatLine, Funnel, REGISTERED } from './demoData';

type Props = {
  funnel: Funnel;
  chat: ChatLine[];
};

const DemoSidePanel = ({ funnel, chat }: Props) => {
  const rows: { label: string; value: number }[] = [
    { label: 'Registered', value: funnel.registered },
    { label: 'Attended', value: funnel.attended },
    { label: 'Added to cart', value: funnel.carted },
    { label: 'Converted', value: funnel.converted },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <h2 className="text-sm font-semibold mb-3">Pipeline (live)</h2>
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.label} className="space-y-1">
              <div className="flex justify-between text-xs text-[#E7E5E4]/70">
                <span>{row.label}</span>
                <span>{row.value}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#75a38d] to-[#f97316] transition-all duration-500"
                  style={{ width: `${(row.value / REGISTERED) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex-1 min-h-[220px]">
        <h2 className="text-sm font-semibold mb-3">Chat</h2>
        {chat.length === 0 ? (
          <p className="text-xs text-[#E7E5E4]/40">
            Start the demo to see chat messages.
          </p>
        ) : (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {chat.map((line) => (
              <li key={`${line.at}-${line.name}`} className="text-xs">
                <span
                  className={`font-semibold ${
                    line.name === 'AI Agent'
                      ? 'text-[#f97316]'
                      : 'text-[#75a38d]'
                  }`}
                >
                  {line.name}:
                </span>{' '}
                <span className="text-[#E7E5E4]/80">{line.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DemoSidePanel;
