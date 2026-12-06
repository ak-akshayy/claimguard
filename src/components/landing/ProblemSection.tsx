import React from 'react';
import { Clock, MessageSquareWarning } from 'lucide-react';
import { PROBLEM_STATS, CASH_FLOW_DELAY_STRIP } from '@/data/landing-stats';
import { StatCard } from './StatCard';
import { Reveal } from './Reveal';

export const ProblemSection: React.FC = () => {
  return (
    <section
      id="problem"
      className="bg-navy-950 text-white py-16 sm:py-24 border-b border-white/10 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <Reveal>
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-400">
              The Problem
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Extra kaam hota hai. Paisa nahi aata.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              A client asks on WhatsApp. The contractor says yes. The work is done. The bill is disputed.
            </p>
          </div>
        </Reveal>

        {/* 8 Stat Blocks */}
        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROBLEM_STATS.map((stat) => (
              <StatCard key={stat.sourceId} stat={stat} />
            ))}
          </div>
        </Reveal>

        {/* Extra Cash-Flow Strip (MSME-wide, clearly labelled) */}
        <Reveal delayMs={100}>
          <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400 shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {CASH_FLOW_DELAY_STRIP.headline}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Scope: <strong className="text-slate-200">{CASH_FLOW_DELAY_STRIP.scopeLabel}</strong> •{' '}
                  <a
                    href={`#${CASH_FLOW_DELAY_STRIP.sourceId}`}
                    className="underline underline-offset-2 hover:text-brand-300"
                  >
                    Source: {CASH_FLOW_DELAY_STRIP.sourceName}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Note under stats */}
        <Reveal delayMs={120}>
          <div className="flex items-start gap-3 rounded-2xl bg-navy-900 border border-white/10 p-4 sm:p-5 text-sm text-slate-300">
            <MessageSquareWarning className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              WhatsApp is where requests arrive. It cannot price the change, lock the approval, or prove completion.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
